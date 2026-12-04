
import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Alert,
  Keyboard,
  StatusBar,
  ScrollView,
} from 'react-native';
import * as Notifications from 'expo-notifications';

const COLORS = {
  background: '#F8F7F2',
  white: '#FFFFFF',
  primary: '#527A62',
  darkGreen: '#304F3D',
  lightGreen: '#E8EFE7',
  softGreen: '#F0F4EE',
  cream: '#F2EBDD',
  text: '#29382E',
  secondary: '#788579',
  border: '#E8E9E1',
  orange: '#D99A4E',
};

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export default function CookingTimerScreen({ navigation }) {
  const [minutes, setMinutes] = useState('5');
  const [seconds, setSeconds] = useState('0');
  const [remainingTime, setRemainingTime] = useState(300);
  const [isRunning, setIsRunning] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);

  const intervalRef = useRef(null);
  const notificationRef = useRef(null);

  const formatTime = (time) => {
    const mins = Math.floor(time / 60);
    const secs = time % 60;

    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const cancelNotification = async () => {
    if (notificationRef.current) {
      await Notifications.cancelScheduledNotificationAsync(
        notificationRef.current
      );
      notificationRef.current = null;
    }
  };

  const requestNotificationPermission = async () => {
    const { status: existingStatus } =
      await Notifications.getPermissionsAsync();

    let finalStatus = existingStatus;

    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    return finalStatus === 'granted';
  };

  // Start Timer
  const startTimer = async () => {
    Keyboard.dismiss();

    if (isRunning) return;

    let totalSeconds = remainingTime;

    if (!hasStarted) {
      const mins = Number(minutes);
      const secs = Number(seconds);

      if (
        minutes.trim() === '' ||
        seconds.trim() === '' ||
        !Number.isInteger(mins) ||
        !Number.isInteger(secs) ||
        mins < 0 ||
        mins > 99 ||
        secs < 0 ||
        secs > 59 ||
        mins * 60 + secs <= 0
      ) {
        Alert.alert(
          'Invalid Time',
          'Please enter a valid time greater than zero.'
        );
        return;
      }

      totalSeconds = mins * 60 + secs;
      setRemainingTime(totalSeconds);
    }

    try {
      const permissionGranted = await requestNotificationPermission();

      if (!permissionGranted) {
        Alert.alert(
          'Notification Permission',
          'Notifications are disabled. The timer will still work while the app is open.'
        );
      } else {
        await cancelNotification();

        notificationRef.current =
          await Notifications.scheduleNotificationAsync({
            content: {
              title: 'Cooking Timer Finished! 🍳',
              body: 'Your cooking time is over. Check your recipe!',
              sound: true,
            },
            trigger: {
              type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
              seconds: totalSeconds,
            },
          });
      }

      setHasStarted(true);
      setIsRunning(true);
    } catch (error) {
      console.log('Timer notification error:', error);
      setHasStarted(true);
      setIsRunning(true);
    }
  };

  // Pause Timer
  const pauseTimer = async () => {
    setIsRunning(false);
    await cancelNotification();
  };

  // Reset Timer
  const resetTimer = async () => {
    clearInterval(intervalRef.current);
    await cancelNotification();

    const mins = Number(minutes) || 0;
    const secs = Number(seconds) || 0;
    const total = mins * 60 + secs;

    setRemainingTime(total);
    setIsRunning(false);
    setHasStarted(false);
  };

  // Countdown
  useEffect(() => {
    if (isRunning) {
      intervalRef.current = setInterval(() => {
        setRemainingTime((previousTime) => {
          if (previousTime <= 1) {
            clearInterval(intervalRef.current);
            setIsRunning(false);
            setHasStarted(false);

            Alert.alert(
              'Time is Up! 🍳',
              'Your cooking time is finished!'
            );

            return 0;
          }

          return previousTime - 1;
        });
      }, 1000);
    }

    return () => clearInterval(intervalRef.current);
  }, [isRunning]);

  useEffect(() => {
    return () => {
      clearInterval(intervalRef.current);
    };
  }, []);

  // Input Changes
  const handleMinutesChange = (value) => {
    if (/^\d{0,2}$/.test(value)) {
      setMinutes(value);

      if (!hasStarted) {
        setRemainingTime(
          (Number(value) || 0) * 60 + (Number(seconds) || 0)
        );
      }
    }
  };

  const handleSecondsChange = (value) => {
    if (/^\d{0,2}$/.test(value)) {
      setSeconds(value);

      if (!hasStarted) {
        setRemainingTime(
          (Number(minutes) || 0) * 60 + (Number(value) || 0)
        );
      }
    }
  };

  const timerStatus = isRunning
    ? 'Cooking in progress...'
    : remainingTime === 0
    ? 'Timer completed!'
    : hasStarted
    ? 'Timer paused'
    : 'Ready to start';

  return (
    <View style={styles.container}>
      <StatusBar
        barStyle="dark-content"
        backgroundColor={COLORS.lightGreen}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.backButton}
            activeOpacity={0.7}
          >
            <Text style={styles.backText}>‹  Back</Text>
          </TouchableOpacity>

          <View style={styles.headerIcon}>
            <Text style={styles.headerEmoji}>⏱️</Text>
          </View>

          <Text style={styles.heading}>Cooking Timer</Text>

          <Text style={styles.subtitle}>
            Perfect timing for every delicious recipe.
          </Text>
        </View>

        {/* Timer Card */}
        <View style={styles.timerCard}>
          <Text style={styles.timerLabel}>TIME REMAINING</Text>

          <View style={styles.clockCircle}>
            <View style={styles.clockInner}>
              <Text style={styles.timerText}>
                {formatTime(remainingTime)}
              </Text>

              <Text style={styles.timerUnit}>
                MINUTES : SECONDS
              </Text>
            </View>
          </View>

          <View style={styles.statusBadge}>
            <View
              style={[
                styles.statusDot,
                isRunning && styles.activeDot,
              ]}
            />

            <Text style={styles.timerStatus}>
              {timerStatus}
            </Text>
          </View>
        </View>

        {/* Time Input */}
        <View style={styles.inputSection}>
          <Text style={styles.inputHeading}>
            Set Cooking Time
          </Text>

          <Text style={styles.inputSubtitle}>
            Choose how long your cooking should take.
          </Text>

          <View style={styles.inputRow}>
            <View style={styles.inputGroup}>
              <TextInput
                style={styles.timeInput}
                value={minutes}
                onChangeText={handleMinutesChange}
                keyboardType="number-pad"
                editable={!hasStarted}
                maxLength={2}
                placeholder="05"
                placeholderTextColor="#AAB3AA"
              />

              <Text style={styles.inputLabel}>Minutes</Text>
            </View>

            <Text style={styles.colon}>:</Text>

            <View style={styles.inputGroup}>
              <TextInput
                style={styles.timeInput}
                value={seconds}
                onChangeText={handleSecondsChange}
                keyboardType="number-pad"
                editable={!hasStarted}
                maxLength={2}
                placeholder="00"
                placeholderTextColor="#AAB3AA"
              />

              <Text style={styles.inputLabel}>Seconds</Text>
            </View>
          </View>
        </View>

        {/* Timer Buttons */}
        <View style={styles.buttonContainer}>
          {!isRunning ? (
            <TouchableOpacity
              style={styles.startButton}
              onPress={startTimer}
              activeOpacity={0.85}
            >
              <Text style={styles.startButtonText}>
                ▶  {hasStarted ? 'Resume Timer' : 'Start Timer'}
              </Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              style={styles.pauseButton}
              onPress={pauseTimer}
              activeOpacity={0.85}
            >
              <Text style={styles.startButtonText}>
                Ⅱ  Pause Timer
              </Text>
            </TouchableOpacity>
          )}

          <TouchableOpacity
            style={styles.resetButton}
            onPress={resetTimer}
            activeOpacity={0.85}
          >
            <Text style={styles.resetButtonText}>
              ↻  Reset Timer
            </Text>
          </TouchableOpacity>
        </View>

        {/* Footer Note */}
        <View style={styles.tipCard}>
          <Text style={styles.tipEmoji}>💡</Text>

          <Text style={styles.tipText}>
            Tip: Keep your timer running while preparing your
            favourite meals. We will notify you when time is up.
          </Text>
        </View>

        <Text style={styles.footer}>
          Made with love for your kitchen ♡
        </Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  scrollContent: {
    paddingBottom: 30,
  },

  // Header
  header: {
    backgroundColor: COLORS.lightGreen,
    paddingHorizontal: 24,
    paddingTop: 42,
    paddingBottom: 27,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },

  backButton: {
    alignSelf: 'flex-start',
    marginBottom: 18,
  },

  backText: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.primary,
  },

  headerIcon: {
    width: 55,
    height: 55,
    borderRadius: 18,
    backgroundColor: COLORS.white,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
  },

  headerEmoji: {
    fontSize: 28,
  },

  heading: {
    fontSize: 29,
    fontWeight: '800',
    color: COLORS.darkGreen,
    letterSpacing: -0.6,
  },

  subtitle: {
    fontSize: 13,
    color: COLORS.secondary,
    marginTop: 7,
    lineHeight: 20,
  },

  // Timer Card
  timerCard: {
    backgroundColor: COLORS.white,
    marginHorizontal: 22,
    marginTop: 25,
    paddingVertical: 27,
    paddingHorizontal: 20,
    borderRadius: 25,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  timerLabel: {
    fontSize: 11,
    color: COLORS.secondary,
    letterSpacing: 2.5,
    fontWeight: '800',
  },

  clockCircle: {
    width: 225,
    height: 225,
    borderRadius: 115,
    borderWidth: 9,
    borderColor: COLORS.lightGreen,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 22,
  },

  clockInner: {
    width: 195,
    height: 195,
    borderRadius: 100,
    backgroundColor: COLORS.softGreen,
    justifyContent: 'center',
    alignItems: 'center',
  },

  timerText: {
    fontSize: 51,
    fontWeight: '800',
    color: COLORS.primary,
    letterSpacing: -1.5,
  },

  timerUnit: {
    fontSize: 9,
    fontWeight: '700',
    color: COLORS.secondary,
    letterSpacing: 1.5,
    marginTop: 5,
  },

  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.softGreen,
    paddingHorizontal: 15,
    paddingVertical: 9,
    borderRadius: 20,
    marginTop: 20,
  },

  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 5,
    backgroundColor: COLORS.orange,
    marginRight: 8,
  },

  activeDot: {
    backgroundColor: COLORS.primary,
  },

  timerStatus: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.darkGreen,
  },

  // Input Section
  inputSection: {
    marginTop: 27,
    alignItems: 'center',
    paddingHorizontal: 24,
  },

  inputHeading: {
    fontSize: 19,
    fontWeight: '800',
    color: COLORS.text,
  },

  inputSubtitle: {
    fontSize: 12,
    color: COLORS.secondary,
    marginTop: 5,
    textAlign: 'center',
  },

  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 20,
  },

  inputGroup: {
    alignItems: 'center',
  },

  timeInput: {
    backgroundColor: COLORS.white,
    width: 90,
    height: 72,
    borderRadius: 17,
    textAlign: 'center',
    fontSize: 29,
    fontWeight: '800',
    color: COLORS.primary,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  inputLabel: {
    marginTop: 9,
    color: COLORS.secondary,
    fontSize: 12,
    fontWeight: '600',
  },

  colon: {
    fontSize: 32,
    fontWeight: '800',
    color: COLORS.primary,
    marginHorizontal: 18,
    marginBottom: 20,
  },

  // Buttons
  buttonContainer: {
    marginHorizontal: 24,
    marginTop: 27,
  },

  startButton: {
    backgroundColor: COLORS.primary,
    paddingVertical: 17,
    borderRadius: 16,
    alignItems: 'center',
  },

  pauseButton: {
    backgroundColor: COLORS.orange,
    paddingVertical: 17,
    borderRadius: 16,
    alignItems: 'center',
  },

  startButtonText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '800',
  },

  resetButton: {
    backgroundColor: COLORS.white,
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.primary,
    marginTop: 12,
  },

  resetButtonText: {
    color: COLORS.primary,
    fontSize: 15,
    fontWeight: '800',
  },

  // Tip
  tipCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.cream,
    marginHorizontal: 24,
    marginTop: 25,
    padding: 15,
    borderRadius: 15,
  },

  tipEmoji: {
    fontSize: 23,
    marginRight: 12,
  },

  tipText: {
    flex: 1,
    fontSize: 11,
    lineHeight: 18,
    color: COLORS.darkGreen,
  },

  footer: {
    textAlign: 'center',
    color: COLORS.secondary,
    fontSize: 11,
    marginTop: 22,
  },
});
