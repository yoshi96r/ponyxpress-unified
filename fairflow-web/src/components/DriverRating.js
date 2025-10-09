import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, Alert } from 'react-native';
import { Colors, Typography, Spacing } from '../constants';
import { Button, Card } from './index';

const DriverRating = ({ 
  driverInfo,
  onSubmitRating,
  onSkip,
  style 
}) => {
  const [rating, setRating] = useState(0);
  const [review, setReview] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleStarPress = (starRating) => {
    setRating(starRating);
  };

  const handleSubmit = async () => {
    if (rating === 0) {
      Alert.alert('Rating Required', 'Please select a star rating before submitting.');
      return;
    }

    try {
      setIsSubmitting(true);
      await onSubmitRating({
        driverId: driverInfo.id,
        rating,
        review: review.trim(),
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      console.error('Submit rating error:', error);
      Alert.alert('Error', 'Failed to submit rating. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const getRatingText = (rating) => {
    switch (rating) {
      case 1: return 'Poor';
      case 2: return 'Fair';
      case 3: return 'Good';
      case 4: return 'Very Good';
      case 5: return 'Excellent';
      default: return 'Tap to rate';
    }
  };

  const StarRating = () => {
    return (
      <View style={styles.starContainer}>
        {[1, 2, 3, 4, 5].map((star) => (
          <TouchableOpacity
            key={star}
            style={styles.starButton}
            onPress={() => handleStarPress(star)}
            activeOpacity={0.7}
          >
            <Text style={[
              styles.star,
              star <= rating ? styles.starFilled : styles.starEmpty
            ]}>
              ★
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    );
  };

  return (
    <Card style={[styles.container, style]}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Rate Your Driver</Text>
        <Text style={styles.subtitle}>
          How was your ride with {driverInfo?.name || 'your driver'}?
        </Text>
      </View>

      {/* Driver Info */}
      {driverInfo && (
        <View style={styles.driverInfo}>
          <View style={styles.driverAvatar}>
            <Text style={styles.driverInitial}>
              {driverInfo.name?.charAt(0)?.toUpperCase() || 'D'}
            </Text>
          </View>
          <View style={styles.driverDetails}>
            <Text style={styles.driverName}>{driverInfo.name}</Text>
            <Text style={styles.driverVehicle}>
              {driverInfo.vehicle?.make} {driverInfo.vehicle?.model} • {driverInfo.vehicle?.licensePlate}
            </Text>
            {driverInfo.averageRating && (
              <View style={styles.driverRating}>
                <Text style={styles.driverRatingText}>
                  ★ {driverInfo.averageRating.toFixed(1)} ({driverInfo.totalRatings} ratings)
                </Text>
              </View>
            )}
          </View>
        </View>
      )}

      {/* Star Rating */}
      <View style={styles.ratingSection}>
        <StarRating />
        <Text style={styles.ratingText}>{getRatingText(rating)}</Text>
      </View>

      {/* Review Input */}
      <View style={styles.reviewSection}>
        <Text style={styles.reviewLabel}>
          Leave a review (optional)
        </Text>
        <TextInput
          style={styles.reviewInput}
          placeholder="Share details about your experience..."
          placeholderTextColor={Colors.textTertiary}
          value={review}
          onChangeText={setReview}
          multiline
          numberOfLines={4}
          maxLength={500}
          textAlignVertical="top"
        />
        <Text style={styles.characterCount}>
          {review.length}/500
        </Text>
      </View>

      {/* Quick Feedback Options */}
      {rating > 0 && (
        <View style={styles.quickFeedback}>
          <Text style={styles.quickFeedbackLabel}>Quick feedback:</Text>
          <View style={styles.feedbackTags}>
            {rating >= 4 ? (
              // Positive feedback options
              ['Great conversation', 'Clean vehicle', 'Safe driving', 'On time', 'Friendly'].map((tag) => (
                <TouchableOpacity
                  key={tag}
                  style={styles.feedbackTag}
                  onPress={() => {
                    const newReview = review ? `${review} ${tag}.` : tag;
                    setReview(newReview);
                  }}
                >
                  <Text style={styles.feedbackTagText}>{tag}</Text>
                </TouchableOpacity>
              ))
            ) : (
              // Negative feedback options
              ['Late arrival', 'Unsafe driving', 'Unclean vehicle', 'Rude behavior', 'Wrong route'].map((tag) => (
                <TouchableOpacity
                  key={tag}
                  style={[styles.feedbackTag, styles.feedbackTagNegative]}
                  onPress={() => {
                    const newReview = review ? `${review} ${tag}.` : tag;
                    setReview(newReview);
                  }}
                >
                  <Text style={[styles.feedbackTagText, styles.feedbackTagTextNegative]}>{tag}</Text>
                </TouchableOpacity>
              ))
            )}
          </View>
        </View>
      )}

      {/* Action Buttons */}
      <View style={styles.actions}>
        <Button
          title="Submit Rating"
          onPress={handleSubmit}
          disabled={rating === 0 || isSubmitting}
          loading={isSubmitting}
          style={[styles.submitButton, rating === 0 && styles.submitButtonDisabled]}
        />
        
        {onSkip && (
          <TouchableOpacity
            style={styles.skipButton}
            onPress={onSkip}
            disabled={isSubmitting}
          >
            <Text style={styles.skipButtonText}>Skip for now</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Privacy Notice */}
      <Text style={styles.privacyNotice}>
        Your rating and review will be shared with the driver and used to improve our service.
      </Text>
    </Card>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: Spacing.lg,
    margin: Spacing.md,
  },
  header: {
    alignItems: 'center',
    marginBottom: Spacing.lg,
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
  driverInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    backgroundColor: Colors.backgroundSecondary,
    borderRadius: 12,
    marginBottom: Spacing.lg,
  },
  driverAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.md,
  },
  driverInitial: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.white,
  },
  driverDetails: {
    flex: 1,
  },
  driverName: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  driverVehicle: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
    marginBottom: Spacing.xs,
  },
  driverRating: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  driverRatingText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
  },
  ratingSection: {
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  starContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: Spacing.md,
  },
  starButton: {
    padding: Spacing.sm,
  },
  star: {
    fontSize: 32,
  },
  starFilled: {
    color: '#FFD700',
  },
  starEmpty: {
    color: Colors.border,
  },
  ratingText: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.medium,
    color: Colors.textPrimary,
  },
  reviewSection: {
    marginBottom: Spacing.lg,
  },
  reviewLabel: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.medium,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  reviewInput: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 8,
    padding: Spacing.md,
    fontSize: Typography.fontSize.base,
    color: Colors.textPrimary,
    backgroundColor: Colors.background,
    minHeight: 100,
  },
  characterCount: {
    fontSize: Typography.fontSize.xs,
    color: Colors.textTertiary,
    textAlign: 'right',
    marginTop: Spacing.xs,
  },
  quickFeedback: {
    marginBottom: Spacing.lg,
  },
  quickFeedbackLabel: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.medium,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  feedbackTags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  feedbackTag: {
    backgroundColor: Colors.primary + '20',
    borderRadius: 16,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.primary + '40',
  },
  feedbackTagNegative: {
    backgroundColor: Colors.error + '20',
    borderColor: Colors.error + '40',
  },
  feedbackTagText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.primary,
  },
  feedbackTagTextNegative: {
    color: Colors.error,
  },
  actions: {
    marginBottom: Spacing.md,
  },
  submitButton: {
    marginBottom: Spacing.md,
  },
  submitButtonDisabled: {
    opacity: 0.5,
  },
  skipButton: {
    alignItems: 'center',
    padding: Spacing.md,
  },
  skipButtonText: {
    fontSize: Typography.fontSize.base,
    color: Colors.textSecondary,
  },
  privacyNotice: {
    fontSize: Typography.fontSize.xs,
    color: Colors.textTertiary,
    textAlign: 'center',
    lineHeight: Typography.lineHeight.relaxed * Typography.fontSize.xs,
  },
});

export default DriverRating;
