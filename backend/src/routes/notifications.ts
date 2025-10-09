/**
 * Notification Routes for Pony-Xpress Backend
 * Handles SMS, Email, and Push notifications
 */

import express from 'express';
import { z } from 'zod';
import { authenticateToken, requirePermission } from '../middleware/auth';
import { logger } from '../utils/logger';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const router = express.Router();

// Validation schemas
const registerTokenSchema = z.object({
  token: z.string().min(1),
  platform: z.enum(['ios', 'android', 'web']),
  deviceId: z.string().optional()
});

const smsNotificationSchema = z.object({
  to: z.string().min(10),
  message: z.string().min(1).max(1600),
  packageId: z.string().optional(),
  type: z.enum(['delivery_update', 'eta_update', 'delivery_attempt', 'delivered'])
});

const emailNotificationSchema = z.object({
  to: z.string().email(),
  subject: z.string().min(1).max(200),
  htmlContent: z.string().min(1),
  textContent: z.string().optional(),
  packageId: z.string().optional(),
  type: z.enum(['delivery_confirmation', 'delivery_update', 'delivery_receipt'])
});

const pushNotificationSchema = z.object({
  title: z.string().min(1).max(100),
  body: z.string().min(1).max(500),
  data: z.record(z.any()).optional(),
  sound: z.string().optional(),
  badge: z.number().optional(),
  userIds: z.array(z.string()).optional()
});

// Apply authentication to all routes (except health check)
// router.use(requireAuth); // We'll apply auth per route instead

// POST /api/notifications/register-token - Register push notification token
router.post('/register-token', authenticateToken, async (req, res) => {
  try {
    const tokenData = registerTokenSchema.parse(req.body);
    const userId = req.user!.id;

    // Store or update the push token for the user
    await prisma.user.update({
      where: { id: userId },
      data: {
        pushToken: tokenData.token,
        devicePlatform: tokenData.platform,
        deviceId: tokenData.deviceId
      }
    });

    logger.info('Push token registered', {
      userId,
      platform: tokenData.platform,
      deviceId: tokenData.deviceId
    });

    res.json({ 
      success: true, 
      message: 'Push token registered successfully' 
    });

  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        error: 'Validation failed',
        details: error.errors
      });
    }

    logger.error('Error registering push token', error);
    res.status(500).json({
      error: 'Internal server error'
    });
  }
});

// POST /api/notifications/sms - Send SMS notification
router.post('/sms', authenticateToken, requirePermission('notifications.send'), async (req, res) => {
  try {
    const smsData = smsNotificationSchema.parse(req.body);

    // In production, integrate with Twilio
    const smsResult = await sendSMSViaTwilio(smsData);

    // Log the notification
    await logNotification({
      type: 'SMS',
      recipient: smsData.to,
      content: smsData.message,
      packageId: smsData.packageId,
      sentBy: req.user!.id,
      status: smsResult.success ? 'SENT' : 'FAILED',
      externalId: smsResult.messageId
    });

    if (smsResult.success) {
      res.json({
        success: true,
        messageId: smsResult.messageId,
        message: 'SMS sent successfully'
      });
    } else {
      res.status(500).json({
        error: 'Failed to send SMS',
        details: smsResult.error
      });
    }

  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        error: 'Validation failed',
        details: error.errors
      });
    }

    logger.error('Error sending SMS notification', error);
    res.status(500).json({
      error: 'Internal server error'
    });
  }
});

// POST /api/notifications/email - Send email notification
router.post('/email', authenticateToken, requirePermission('notifications.send'), async (req, res) => {
  try {
    const emailData = emailNotificationSchema.parse(req.body);

    // In production, integrate with SendGrid
    const emailResult = await sendEmailViaSendGrid(emailData);

    // Log the notification
    await logNotification({
      type: 'EMAIL',
      recipient: emailData.to,
      content: emailData.subject,
      packageId: emailData.packageId,
      sentBy: req.user!.id,
      status: emailResult.success ? 'SENT' : 'FAILED',
      externalId: emailResult.messageId
    });

    if (emailResult.success) {
      res.json({
        success: true,
        messageId: emailResult.messageId,
        message: 'Email sent successfully'
      });
    } else {
      res.status(500).json({
        error: 'Failed to send email',
        details: emailResult.error
      });
    }

  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        error: 'Validation failed',
        details: error.errors
      });
    }

    logger.error('Error sending email notification', error);
    res.status(500).json({
      error: 'Internal server error'
    });
  }
});

// POST /api/notifications/push - Send push notification
router.post('/push', authenticateToken, requirePermission('notifications.send'), async (req, res) => {
  try {
    const pushData = pushNotificationSchema.parse(req.body);

    // Get target users' push tokens
    const targetUsers = pushData.userIds 
      ? await prisma.user.findMany({
          where: { 
            id: { in: pushData.userIds },
            pushToken: { not: null }
          },
          select: { id: true, pushToken: true, name: true }
        })
      : await prisma.user.findMany({
          where: { pushToken: { not: null } },
          select: { id: true, pushToken: true, name: true }
        });

    if (targetUsers.length === 0) {
      return res.status(400).json({
        error: 'No users with push tokens found'
      });
    }

    // Send push notifications via Expo
    const pushResults = await sendPushNotificationsViaExpo(targetUsers, pushData);

    // Log notifications
    for (const user of targetUsers) {
      await logNotification({
        type: 'PUSH',
        recipient: user.id,
        content: pushData.title,
        packageId: undefined,
        sentBy: req.user!.id,
        status: 'SENT'
      });
    }

    res.json({
      success: true,
      sentCount: pushResults.successCount,
      failedCount: pushResults.failureCount,
      message: `Push notifications sent to ${pushResults.successCount} users`
    });

  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        error: 'Validation failed',
        details: error.errors
      });
    }

    logger.error('Error sending push notification', error);
    res.status(500).json({
      error: 'Internal server error'
    });
  }
});

// GET /api/notifications/history - Get notification history
router.get('/history', authenticateToken, requirePermission('notifications.read'), async (req, res) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const type = req.query.type as string;
    const packageId = req.query.packageId as string;

    const where: any = {};
    if (type) where.type = type;
    if (packageId) where.packageId = packageId;

    const [notifications, total] = await Promise.all([
      prisma.notificationLog.findMany({
        where,
        include: {
          sentBy: {
            select: { name: true, employeeId: true }
          },
          package: {
            select: { trackingNumber: true, recipientName: true }
          }
        },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit
      }),
      prisma.notificationLog.count({ where })
    ]);

    res.json({
      notifications,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });

  } catch (error) {
    logger.error('Error fetching notification history', error);
    res.status(500).json({
      error: 'Internal server error'
    });
  }
});

// Helper functions for external service integration

async function sendSMSViaTwilio(smsData: any) {
  try {
    // In production, use actual Twilio SDK
    // const twilio = require('twilio');
    // const client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
    
    // For demo purposes, simulate SMS sending
    console.log('📱 Sending SMS:', smsData);
    
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 500));
    
    return {
      success: true,
      messageId: `sms_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    };
    
    // Production Twilio implementation:
    // const message = await client.messages.create({
    //   body: smsData.message,
    //   from: process.env.TWILIO_PHONE_NUMBER,
    //   to: smsData.to
    // });
    // return { success: true, messageId: message.sid };
    
  } catch (error) {
    logger.error('Error sending SMS via Twilio', error);
    return { success: false, error: error.message };
  }
}

async function sendEmailViaSendGrid(emailData: any) {
  try {
    // In production, use actual SendGrid SDK
    // const sgMail = require('@sendgrid/mail');
    // sgMail.setApiKey(process.env.SENDGRID_API_KEY);
    
    // For demo purposes, simulate email sending
    console.log('📧 Sending Email:', emailData);
    
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 800));
    
    return {
      success: true,
      messageId: `email_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    };
    
    // Production SendGrid implementation:
    // const msg = {
    //   to: emailData.to,
    //   from: process.env.SENDGRID_FROM_EMAIL,
    //   subject: emailData.subject,
    //   html: emailData.htmlContent,
    //   text: emailData.textContent
    // };
    // const result = await sgMail.send(msg);
    // return { success: true, messageId: result[0].headers['x-message-id'] };
    
  } catch (error) {
    logger.error('Error sending email via SendGrid', error);
    return { success: false, error: error.message };
  }
}

async function sendPushNotificationsViaExpo(users: any[], pushData: any) {
  try {
    // In production, use Expo push notification service
    const { Expo } = require('expo-server-sdk');
    const expo = new Expo();
    
    const messages = users
      .filter(user => Expo.isExpoPushToken(user.pushToken))
      .map(user => ({
        to: user.pushToken,
        title: pushData.title,
        body: pushData.body,
        data: pushData.data || {},
        sound: pushData.sound || 'default',
        badge: pushData.badge
      }));

    if (messages.length === 0) {
      return { successCount: 0, failureCount: users.length };
    }

    // For demo purposes, simulate push sending
    console.log('🔔 Sending Push Notifications:', messages.length);
    await new Promise(resolve => setTimeout(resolve, 300));
    
    return {
      successCount: messages.length,
      failureCount: 0
    };
    
    // Production Expo implementation:
    // const chunks = expo.chunkPushNotifications(messages);
    // let successCount = 0;
    // let failureCount = 0;
    
    // for (const chunk of chunks) {
    //   const ticketChunk = await expo.sendPushNotificationsAsync(chunk);
    //   ticketChunk.forEach(ticket => {
    //     if (ticket.status === 'ok') {
    //       successCount++;
    //     } else {
    //       failureCount++;
    //     }
    //   });
    // }
    
    // return { successCount, failureCount };
    
  } catch (error) {
    logger.error('Error sending push notifications via Expo', error);
    return { successCount: 0, failureCount: users.length };
  }
}

async function logNotification(data: {
  type: string;
  recipient: string;
  content: string;
  packageId?: string;
  sentBy: string;
  status: string;
  externalId?: string;
}) {
  try {
    await prisma.notificationLog.create({
      data: {
        type: data.type,
        recipient: data.recipient,
        content: data.content,
        packageId: data.packageId,
        sentById: data.sentBy,
        status: data.status,
        externalId: data.externalId,
        createdAt: new Date()
      }
    });
  } catch (error) {
    logger.error('Error logging notification', error);
  }
}

export default router;
