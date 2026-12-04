
import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Alert,
  Keyboard,
} from 'react-native';
import * as Notifications from 'expo-notifications';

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

  const pauseTimer = async () => {
    setIsRunning(false);
    await cancelNotification();
  };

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

  const handleMinutesChange = (value) => {
    if (/^\d{0,2}$/.test(value)) {
      setMinutes(value);
      if (!hasStarted) {
        setRemainingTime((Number(value) || 0) * 60 + (Number(seconds) || 0));
      }
    }
  };

  const handleSecondsChange = (value) => {
    if (/^\d{0,2}$/.test(value)) {
      setSeconds(value);
      if (!hasStarted) {
        setRemainingTime((Number(minutes) || 0) * 60 + (Number(value) || 0));
      }
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Cooking Timer</Text>
      <Text style={styles.subtitle}>
        Keep track of your cooking time ⏱️
      </Text>

      <View style={styles.timerCard}>
        <Text style={styles.timerLabel}>TIME REMAINING</Text>

        <Text style={styles.timerText}>
          {formatTime(remainingTime)}
        </Text>

        <Text style={styles.timerStatus}>
          {isRunning
            ? 'Cooking in progress... 🍳'
            : remainingTime === 0
            ? 'Timer completed!'
            : hasStarted
            ? 'Timer paused'
            : 'Ready to start'}
        </Text>
      </View>

      <View style={styles.inputSection}>
        <Text style={styles.inputHeading}>Set Cooking Time</Text>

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
            />
            <Text style={styles.inputLabel}>Seconds</Text>
          </View>
        </View>
      </View>

      <View style={styles.buttonContainer}>
        {!isRunning ? (
          <TouchableOpacity
            style={styles.startButton}
            onPress={startTimer}
          >
            <Text style={styles.buttonText}>
              {hasStarted ? 'Resume' : 'Start Timer'}
            </Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            style={styles.pauseButton}
            onPress={pauseTimer}
          >
            <Text style={styles.buttonText}>Pause</Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity
          style={styles.resetButton}
          onPress={resetTimer}
        >
          <Text style={styles.resetButtonText}>Reset</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F7FAF5',
    padding: 24,
    paddingTop: 55,
  },
  heading: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#244B32',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    color: '#777',
    textAlign: 'center',
    marginTop: 8,
  },
  timerCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 30,
    alignItems: 'center',
    marginTop: 35,
    elevation: 4,
  },
  timerLabel: {
    fontSize: 13,
    color: '#777',
    letterSpacing: 2,
    fontWeight: '600',
  },
  timerText: {
    fontSize: 62,
    fontWeight: 'bold',
    color: '#2E7D46',
    marginVertical: 15,
  },
  timerStatus: {
    fontSize: 14,
    color: '#666',
  },
  inputSection: {
    marginTop: 35,
    alignItems: 'center',
  },
  inputHeading: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#244B32',
    marginBottom: 20,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 20,
  },
  inputGroup: {
    alignItems: 'center',
  },
  timeInput: {
    backgroundColor: '#FFFFFF',
    width: 85,
    height: 70,
    borderRadius: 15,
    textAlign: 'center',
    fontSize: 30,
    fontWeight: 'bold',
    color: '#2E7D46',
    borderWidth: 1,
    borderColor: '#DCE8DD',
  },
  inputLabel: {
    marginTop: 8,
    color: '#777',
    fontSize: 13,
  },
  colon: {
    fontSize: 35,
    fontWeight: 'bold',
    color: '#2E7D46',
  },
  buttonContainer: {
    marginTop: 35,
    gap: 15,
  },
  startButton: {
    backgroundColor: '#2E7D46',
    padding: 17,
    borderRadius: 15,
    alignItems: 'center',
  },
  pauseButton: {
    backgroundColor: '#E69A32',
    padding: 17,
    borderRadius: 15,
    alignItems: 'center',
  },
  resetButton: {
    backgroundColor: '#FFFFFF',
    padding: 17,
    borderRadius: 15,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#2E7D46',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: 'bold',
  },
  resetButtonText: {
    color: '#2E7D46',
    fontSize: 17,
    fontWeight: 'bold',
  },
});
