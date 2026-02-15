import Constants from 'expo-constants';

const isExpoGo = Constants.appOwnership === 'expo';

const getNotificationsModule = async () => {
  if (isExpoGo) return null;
  try {
    const mod = await import('expo-notifications');
    return mod;
  } catch {
    return null;
  }
};

let handlerConfigured = false;

export const notificationService = {
  async isSupported() {
    if (isExpoGo) return false;
    const Notifications = await getNotificationsModule();
    return Boolean(Notifications);
  },

  async ensurePermissions() {
    const Notifications = await getNotificationsModule();
    if (!Notifications) return false;

    if (!handlerConfigured) {
      Notifications.setNotificationHandler({
        handleNotification: async () => ({
          shouldShowAlert: true,
          shouldPlaySound: true,
          shouldSetBadge: false
        })
      });
      handlerConfigured = true;
    }

    const current = await Notifications.getPermissionsAsync();
    if (!current.granted) {
      const request = await Notifications.requestPermissionsAsync();
      if (!request.granted) return false;
    }

    await Notifications.setNotificationChannelAsync('payments', {
      name: 'Payment Reminders',
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 150, 250]
    });

    return true;
  },

  async scheduleReminder({
    title,
    body,
    triggerDate
  }: {
    title: string;
    body: string;
    triggerDate: Date;
  }) {
    const Notifications = await getNotificationsModule();
    if (!Notifications) return undefined;
    if (triggerDate.getTime() <= Date.now()) return undefined;

    return Notifications.scheduleNotificationAsync({
      content: { title, body, sound: true },
      trigger: triggerDate
    });
  },

  async cancelReminder(notificationId?: string) {
    const Notifications = await getNotificationsModule();
    if (!Notifications || !notificationId) return;
    await Notifications.cancelScheduledNotificationAsync(notificationId);
  }
};
