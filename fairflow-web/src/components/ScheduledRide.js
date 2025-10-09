import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { Colors, Typography, Spacing } from '../constants';
import { Button, Card } from './index';

const ScheduledRide = ({ 
  onScheduleRide,
  onBookNow,
  rideDetails,
  style 
}) => {
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedTime, setSelectedTime] = useState(null);
  const [isScheduling, setIsScheduling] = useState(false);

  // Generate available dates (next 7 days)
  const generateAvailableDates = () => {
    const dates = [];
    const today = new Date();
    
    for (let i = 0; i < 7; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() + i);
      
      dates.push({
        date: date,
        label: i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }),
        value: date.toISOString().split('T')[0],
      });
    }
    
    return dates;
  };

  // Generate available time slots
  const generateTimeSlots = () => {
    const slots = [];
    const now = new Date();
    const isToday = selectedDate === now.toISOString().split('T')[0];
    const currentHour = now.getHours();
    const currentMinute = now.getMinutes();
    
    // Start from next hour if today, otherwise from 6 AM
    const startHour = isToday ? Math.max(currentHour + 1, 6) : 6;
    const endHour = 23; // Until 11 PM
    
    for (let hour = startHour; hour <= endHour; hour++) {
      for (let minute = 0; minute < 60; minute += 15) {
        // Skip past times if today
        if (isToday && hour === currentHour + 1 && minute <= currentMinute) {
          continue;
        }
        
        const timeString = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
        const displayTime = new Date(2000, 0, 1, hour, minute).toLocaleTimeString('en-US', {
          hour: 'numeric',
          minute: '2-digit',
          hour12: true,
        });
        
        slots.push({
          value: timeString,
          label: displayTime,
        });
      }
    }
    
    return slots;
  };

  const availableDates = generateAvailableDates();
  const availableTimeSlots = selectedDate ? generateTimeSlots() : [];

  const handleDateSelect = (date) => {
    setSelectedDate(date.value);
    setSelectedTime(null); // Reset time when date changes
  };

  const handleTimeSelect = (time) => {
    setSelectedTime(time.value);
  };

  const handleScheduleRide = async () => {
    if (!selectedDate || !selectedTime) {
      Alert.alert('Incomplete Selection', 'Please select both date and time for your scheduled ride.');
      return;
    }

    const scheduledDateTime = new Date(`${selectedDate}T${selectedTime}`);
    const now = new Date();
    
    // Check if scheduled time is at least 30 minutes in the future
    const timeDiff = scheduledDateTime.getTime() - now.getTime();
    const minAdvanceTime = 30 * 60 * 1000; // 30 minutes in milliseconds
    
    if (timeDiff < minAdvanceTime) {
      Alert.alert(
        'Invalid Time',
        'Scheduled rides must be at least 30 minutes in advance. Please select a later time.'
      );
      return;
    }

    try {
      setIsScheduling(true);
      await onScheduleRide({
        ...rideDetails,
        scheduledDateTime: scheduledDateTime.toISOString(),
        isScheduled: true,
      });
    } catch (error) {
      console.error('Schedule ride error:', error);
      Alert.alert('Error', 'Failed to schedule ride. Please try again.');
    } finally {
      setIsScheduling(false);
    }
  };

  const formatScheduledTime = () => {
    if (!selectedDate || !selectedTime) return '';
    
    const date = availableDates.find(d => d.value === selectedDate);
    const time = availableTimeSlots.find(t => t.value === selectedTime);
    
    return `${date?.label} at ${time?.label}`;
  };

  return (
    <View style={[styles.container, style]}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Schedule Your Ride</Text>
          <Text style={styles.subtitle}>
            Book a ride for later or ride now
          </Text>
        </View>

        {/* Quick Book Now Option */}
        <Card style={styles.bookNowCard}>
          <View style={styles.bookNowContent}>
            <View style={styles.bookNowIcon}>
              <Text style={styles.bookNowIconText}>⚡</Text>
            </View>
            <View style={styles.bookNowInfo}>
              <Text style={styles.bookNowTitle}>Ride Now</Text>
              <Text style={styles.bookNowDescription}>
                Get a ride immediately
              </Text>
            </View>
            <Button
              title="Book Now"
              onPress={onBookNow}
              style={styles.bookNowButton}
              size="small"
            />
          </View>
        </Card>

        {/* Date Selection */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Select Date</Text>
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false}
            style={styles.dateScroll}
          >
            {availableDates.map((date) => (
              <TouchableOpacity
                key={date.value}
                style={[
                  styles.dateButton,
                  selectedDate === date.value && styles.dateButtonSelected
                ]}
                onPress={() => handleDateSelect(date)}
              >
                <Text style={[
                  styles.dateButtonText,
                  selectedDate === date.value && styles.dateButtonTextSelected
                ]}>
                  {date.label}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Time Selection */}
        {selectedDate && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Select Time</Text>
            <View style={styles.timeGrid}>
              {availableTimeSlots.map((time) => (
                <TouchableOpacity
                  key={time.value}
                  style={[
                    styles.timeButton,
                    selectedTime === time.value && styles.timeButtonSelected
                  ]}
                  onPress={() => handleTimeSelect(time)}
                >
                  <Text style={[
                    styles.timeButtonText,
                    selectedTime === time.value && styles.timeButtonTextSelected
                  ]}>
                    {time.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        {/* Schedule Summary */}
        {selectedDate && selectedTime && (
          <Card style={styles.summaryCard}>
            <Text style={styles.summaryTitle}>Scheduled Ride Summary</Text>
            <View style={styles.summaryItem}>
              <Text style={styles.summaryLabel}>Date & Time:</Text>
              <Text style={styles.summaryValue}>{formatScheduledTime()}</Text>
            </View>
            <View style={styles.summaryItem}>
              <Text style={styles.summaryLabel}>From:</Text>
              <Text style={styles.summaryValue}>{rideDetails?.pickup?.address || 'Current location'}</Text>
            </View>
            <View style={styles.summaryItem}>
              <Text style={styles.summaryLabel}>To:</Text>
              <Text style={styles.summaryValue}>{rideDetails?.destination?.address || 'Destination'}</Text>
            </View>
            <View style={styles.summaryItem}>
              <Text style={styles.summaryLabel}>Estimated Fare:</Text>
              <Text style={styles.summaryValue}>${rideDetails?.estimatedFare?.toFixed(2) || '0.00'}</Text>
            </View>
          </Card>
        )}

        {/* Important Notes */}
        <View style={styles.notesSection}>
          <Text style={styles.notesTitle}>Important Notes</Text>
          <View style={styles.noteItem}>
            <Text style={styles.noteBullet}>•</Text>
            <Text style={styles.noteText}>
              Scheduled rides must be booked at least 30 minutes in advance
            </Text>
          </View>
          <View style={styles.noteItem}>
            <Text style={styles.noteBullet}>•</Text>
            <Text style={styles.noteText}>
              You'll receive a confirmation and reminder notifications
            </Text>
          </View>
          <View style={styles.noteItem}>
            <Text style={styles.noteBullet}>•</Text>
            <Text style={styles.noteText}>
              Driver will be assigned 15 minutes before your scheduled time
            </Text>
          </View>
          <View style={styles.noteItem}>
            <Text style={styles.noteBullet}>•</Text>
            <Text style={styles.noteText}>
              You can cancel or modify your ride up to 1 hour before
            </Text>
          </View>
        </View>
      </ScrollView>

      {/* Action Buttons */}
      <View style={styles.actions}>
        <Button
          title="Schedule Ride"
          onPress={handleScheduleRide}
          disabled={!selectedDate || !selectedTime || isScheduling}
          loading={isScheduling}
          style={[
            styles.scheduleButton,
            (!selectedDate || !selectedTime) && styles.scheduleButtonDisabled
          ]}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    padding: Spacing.lg,
    alignItems: 'center',
  },
  title: {
    fontSize: Typography.fontSize.xl,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  subtitle: {
    fontSize: Typography.fontSize.base,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  bookNowCard: {
    margin: Spacing.lg,
    padding: Spacing.lg,
    backgroundColor: Colors.primary + '10',
    borderLeftWidth: 4,
    borderLeftColor: Colors.primary,
  },
  bookNowContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  bookNowIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.md,
  },
  bookNowIconText: {
    fontSize: 20,
    color: Colors.white,
  },
  bookNowInfo: {
    flex: 1,
  },
  bookNowTitle: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  bookNowDescription: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
  },
  bookNowButton: {
    minWidth: 100,
  },
  section: {
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  sectionTitle: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
  },
  dateScroll: {
    flexDirection: 'row',
  },
  dateButton: {
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 8,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    marginRight: Spacing.sm,
    minWidth: 100,
    alignItems: 'center',
  },
  dateButtonSelected: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  dateButtonText: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.medium,
    color: Colors.textPrimary,
  },
  dateButtonTextSelected: {
    color: Colors.white,
  },
  timeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  timeButton: {
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 8,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    minWidth: 80,
    alignItems: 'center',
  },
  timeButtonSelected: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  timeButtonText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textPrimary,
  },
  timeButtonTextSelected: {
    color: Colors.white,
  },
  summaryCard: {
    margin: Spacing.lg,
    padding: Spacing.lg,
  },
  summaryTitle: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
  },
  summaryItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.sm,
  },
  summaryLabel: {
    fontSize: Typography.fontSize.base,
    color: Colors.textSecondary,
    flex: 1,
  },
  summaryValue: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.medium,
    color: Colors.textPrimary,
    flex: 2,
    textAlign: 'right',
  },
  notesSection: {
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  notesTitle: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
  },
  noteItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: Spacing.sm,
  },
  noteBullet: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
    marginRight: Spacing.sm,
    marginTop: 2,
  },
  noteText: {
    flex: 1,
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
    lineHeight: Typography.lineHeight.normal * Typography.fontSize.sm,
  },
  actions: {
    padding: Spacing.lg,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    backgroundColor: Colors.background,
  },
  scheduleButton: {
    width: '100%',
  },
  scheduleButtonDisabled: {
    opacity: 0.5,
  },
});

export default ScheduledRide;
