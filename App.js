import React, { useState, useEffect, useRef } from 'react';
import { StyleSheet, Text, View, ActivityIndicator, Dimensions, ScrollView, Animated, StatusBar, TouchableOpacity, Vibration, Platform, Switch } from 'react-native';
import * as Location from 'expo-location';
import { Magnetometer } from 'expo-sensors';
import { FontAwesome5, MaterialCommunityIcons } from '@expo/vector-icons';
import * as Localization from 'expo-localization';
import * as Notifications from 'expo-notifications';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width } = Dimensions.get('window');
const MECCA_LAT = 21.4225;
const MECCA_LON = 39.8262;

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

const translations = {
  ar: {
    loading: 'جاري تحديد الموقع وحساب المواقيت والقبلة...',
    errorLocation: 'إذن الوصول للموقع مرفوض. يرجى تفعيله لعرض المواقيت والقبلة بشكل صحيح.',
    errorFetch: 'حدث خطأ أثناء جلب البيانات. يرجى التحقق من اتصال الإنترنت والـ GPS.',
    retry: 'إعادة المحاولة وتحديث البيانات',
    unknownLocation: 'موقع غير معروف',
    loadingCity: 'جاري تحديد المدينة...',
    countdownLabel: 'المتبقي لأذان ',
    qiblaTitle: 'اتجاه القبلة الحي',
    alignedSuccess: 'أنت باتجاه القبلة الصحيح الآن مائة بالمائة',
    directionTip: 'يرجى تدوير الجهاز حتى يتطابق السهم مع المؤشر العلوي',
    prayerToday: 'مواقيت الصلاة اليوم',
    azanSoundLabel: 'تنبيه الأذان الصوتي',
    notificationTitle: 'حان الآن موعد أذان ',
    notificationBody: 'تنبيه لدخول وقت الصلاة، صلاة مقبولة بإذن الله.',
    Fajr: 'الفجر', Dhuhr: 'الظهر', Asr: 'العصر', Maghrib: 'المغرب', Isha: 'العشاء'
  },
  en: {
    loading: 'Determining location and calculating prayer times & Qibla...',
    errorLocation: 'Location permission denied. Please enable it to view times and Qibla correctly.',
    errorFetch: 'Error fetching data. Please check internet connection and GPS.',
    retry: 'Retry and update data',
    unknownLocation: 'Unknown location',
    loadingCity: 'Determining city...',
    countdownLabel: 'Remaining for ',
    qiblaTitle: 'Live Qibla Direction',
    alignedSuccess: 'You are perfectly aligned with Qibla now',
    directionTip: 'Please rotate device to align the arrow with the top pointer',
    prayerToday: 'Today\'s Prayer Times',
    azanSoundLabel: 'Azan Sound Notification',
    notificationTitle: 'It is time for ',
    notificationBody: 'Prayer time has arrived. May Allah accept your prayers.',
    Fajr: 'Fajr', Dhuhr: 'Dhuhr', Asr: 'Asr', Maghrib: 'Maghrib', Isha: 'Isha'
  },
  es: {
    loading: 'Determinando ubicación y calculando horarios de oración y Qibla...',
    errorLocation: 'Permiso de ubicación denegado. Actívelo para ver los horarios y la Qibla correctamente.',
    errorFetch: 'Error al obtener datos. Verifique la conexión a Internet y el GPS.',
    retry: 'Reintentar y actualizar',
    unknownLocation: 'Ubicación desconocida',
    loadingCity: 'Determinando ciudad...',
    countdownLabel: 'Restante para ',
    qiblaTitle: 'Dirección de la Qibla en Vivo',
    alignedSuccess: 'Está perfectamente alineado con la Qibla ahora',
    directionTip: 'Gire el dispositivo para alinear la flecha con el puntero superior',
    prayerToday: 'Horarios de Oración de Hoy',
    azanSoundLabel: 'Notificación de sonido Azan',
    notificationTitle: 'Es hora de ',
    notificationBody: 'El tiempo de oración ha llegado.',
    Fajr: 'Fajr', Dhuhr: 'Dhuhr', Asr: 'Asr', Maghrib: 'Maghrib', Isha: 'Isha'
  },
  fr: {
    loading: 'Détermination du lieu et calcul des heures de prière et de la Qibla...',
    errorLocation: 'Autorisation de localisation refusée. Veuillez l\'activer pour afficher correctement les horaires.',
    errorFetch: 'Erreur lors de la récupération des données. Veuillez vérifier la connexion Internet et le GPS.',
    retry: 'Réessayer et mettre à jour',
    unknownLocation: 'Emplacement inconnu',
    loadingCity: 'Détermination de la ville...',
    countdownLabel: 'Temps restant pour ',
    qiblaTitle: 'Direction de la Qibla en Direct',
    alignedSuccess: 'Vous êtes parfaitement aligné avec la Qibla',
    directionTip: 'Veuillez faire pivoter l\'appareil pour aligner la flèche avec le repère supérieur',
    prayerToday: 'Heures de prière aujourd\'hui',
    azanSoundLabel: 'Notification sonore Azan',
    notificationTitle: 'C\'est l\'heure de ',
    notificationBody: 'L\'heure de la prière est arrivée.',
    Fajr: 'Fajr', Dhuhr: 'Dhuhr', Asr: 'Asr', Maghrib: 'Maghrib', Isha: 'Isha'
  },
  de: {
    loading: 'Standort wird ermittelt und Gebetszeiten & Qibla werden berechnet...',
    errorLocation: 'Standortberechtigung verweigert. Bitte aktivieren Sie diese, um Zeiten und Qibla korrekt anzuzeigen.',
    errorFetch: 'Fehler beim Abrufen der Daten. Bitte überprüfen Sie Internetverbindung und GPS.',
    retry: 'Wiederholen und aktualisieren',
    unknownLocation: 'Unbekannter Standort',
    loadingCity: 'Stadt wird ermittelt...',
    countdownLabel: 'Verbleibend für ',
    qiblaTitle: 'Live-Qibla-Richtung',
    alignedSuccess: 'Sie sind jetzt perfekt auf die Qibla ausgerichtet',
    directionTip: 'Bitte drehen Sie das Gerät, um den Pfeil am oberen Zeiger auszurichten',
    prayerToday: 'Heutige Gebetszeiten',
    azanSoundLabel: 'Azan-Tonbenachrichtigung',
    notificationTitle: 'Es ist Zeit für ',
    notificationBody: 'Die Gebetszeit ist da.',
    Fajr: 'Fajr', Dhuhr: 'Dhuhr', Asr: 'Asr', Maghrib: 'Maghrib', Isha: 'Isha'
  },
  pt: {
    loading: 'Determinando localização e calculando horários de oração e Qibla...',
    errorLocation: 'Permissão de localização negada. Ative-a para ver os horários e a Qibla corretamente.',
    errorFetch: 'Erro ao buscar dados. Verifique a conexão com a internet e o GPS.',
    retry: 'Tentar novamente e atualizar',
    unknownLocation: 'Localização desconhecida',
    loadingCity: 'Determinando cidade...',
    countdownLabel: 'Restante para ',
    qiblaTitle: 'Direção da Qibla ao Vivo',
    alignedSuccess: 'Você está perfeitamente alinhado com a Qibla agora',
    directionTip: 'Gire o dispositivo para alinhar a seta com o ponteiro superior',
    prayerToday: 'Horários de Oração de Hoje',
    azanSoundLabel: 'Notificação sonora Azan',
    notificationTitle: 'É hora de ',
    notificationBody: 'O horário da oração chegou.',
    Fajr: 'Fajr', Dhuhr: 'Dhuhr', Asr: 'Asr', Maghrib: 'Maghrib', Isha: 'Isha'
  },
  tr: {
    loading: 'Konum belirleniyor ve namaz vakitleri ile Kıble hesaplanıyor...',
    errorLocation: 'Konum izni reddedildi. Vakitleri ve Kıbleyi doğru görmek için lütfen izni etkinleştirin.',
    errorFetch: 'Veriler alınırken hata oluştu. Lütfen internet bağlantısını ve GPS\'i kontrol edin.',
    retry: 'Yeniden Dene ve Güncelle',
    unknownLocation: 'Bilinmeyen konum',
    loadingCity: 'Şehir belirleniyor...',
    countdownLabel: 'Kalan süre: ',
    qiblaTitle: 'Canlı Kıble Yönü',
    alignedSuccess: 'Şu anda Kıbleye tam olarak hizalandınız',
    directionTip: 'Lütfen oku üstteki göstergeyle hizalamak için cihazı döndürün',
    prayerToday: 'Bugünkü Namaz Vakitleri',
    azanSoundLabel: 'Ezan Sesi Bildirimi',
    notificationTitle: 'Namaz vakti geldi: ',
    notificationBody: 'Ezan okunuyor, namaz vakti.',
    Fajr: 'İmsak', Dhuhr: 'Öğle', Asr: 'İkindi', Maghrib: 'Akşam', Isha: 'Yatsı'
  },
  id: {
    loading: 'Menentukan lokasi dan menghitung waktu sholat & Kiblat...',
    errorLocation: 'Izin lokasi ditolak. Silakan aktifkan untuk melihat waktu dan Kiblat dengan benar.',
    errorFetch: 'Gagal mengambil data. Silakan periksa koneksi internet dan GPS.',
    retry: 'Coba lagi dan perbarui',
    unknownLocation: 'Lokasi tidak diketahui',
    loadingCity: 'Menentukan kota...',
    countdownLabel: 'Waktu tersisa untuk ',
    qiblaTitle: 'Arah Kiblat Langsung',
    alignedSuccess: 'Anda sudah sejajar sempurna dengan Kiblat sekarang',
    directionTip: 'Silakan putar perangkat untuk menyelaraskan panah dengan penunjuk atas',
    prayerToday: 'Waktu Sholat Hari Ini',
    azanSoundLabel: 'Notifikasi Suara Adzan',
    notificationTitle: 'Waktunya sholat untuk ',
    notificationBody: 'Waktu sholat telah tiba.',
    Fajr: 'Subuh', Dhuhr: 'Dzuhur', Asr: 'Ashar', Maghrib: 'Maghrib', Isha: 'Isya'
  },
  ru: {
    loading: 'Определение местоположения и расчет времени намаза и Киблы...',
    errorLocation: 'В доступе к местоположению отказано. Включите его для корректного отображения времени и Киблы.',
    errorFetch: 'Ошибка получения данных. Проверьте интернет-соединение и GPS.',
    retry: 'Повторить попытку и обновить',
    unknownLocation: 'Неизвестное местоположение',
    loadingCity: 'Определение города...',
    countdownLabel: 'Осталось до ',
    qiblaTitle: 'Живое направление Киблы',
    alignedSuccess: 'Вы идеально выровнены по Кибле сейчас',
    directionTip: 'Пожалуйста, поверните устройство, чтобы совместить стрелку с верхним указателем',
    prayerToday: 'Время намаза на сегодня',
    azanSoundLabel: 'Звуковое уведомление Азана',
    notificationTitle: 'Время для намаза ',
    notificationBody: 'Наступило время молитвы.',
    Fajr: 'Фаджр', Dhuhr: 'Зухр', Asr: 'Аср', Maghrib: 'Магриб', Isha: 'Иша'
  },
  hi: {
    loading: 'स्थान का निर्धारण और प्रार्थना के समय और किबला की गणना की जा रही है...',
    errorLocation: 'स्थान की अनुमति अस्वीकार कर दी गई। समय और किबला को सही ढंग से देखने के लिए इसे सक्षम करें।',
    errorFetch: 'डेटा प्राप्त करने में त्रुटि। कृपया इंटरनेट कनेक्शन और जीपीएस की जांच करें।',
    retry: 'पुनः प्रयास करें और अपडेट करें',
    unknownLocation: 'अज्ञात स्थान',
    loadingCity: 'शहर का निर्धारण किया जा रहा है...',
    countdownLabel: 'के लिए शेष समय ',
    qiblaTitle: 'लाइव किबला दिशा',
    alignedSuccess: 'अब आप किबला के साथ बिल्कुल संरेखित हैं',
    directionTip: 'कृपया तीर को शीर्ष सूचक के साथ संरेखित करने के लिए डिवाइस को घुमाएं',
    prayerToday: 'आज की प्रार्थना का समय',
    azanSoundLabel: 'अज़ान ध्वनि अधिसूचना',
    notificationTitle: 'प्रार्थना का समय हो गया है: ',
    notificationBody: 'प्रार्थना का समय आ गया है।',
    Fajr: 'फज्र', Dhuhr: 'धुहर', Asr: 'असर', Maghrib: 'मगरिब', Isha: 'इशा'
  }
};

export default function App() {
  const locales = Localization.getLocales();
  const deviceLang = locales && locales[0] && locales[0].languageCode ? locales[0].languageCode : 'en';
  const selectedLanguage = translations[deviceLang] ? deviceLang : 'en';
  const t = translations[selectedLanguage];

  const [location, setLocation] = useState(null);
  const [cityName, setCityName] = useState(t.loadingCity);
  const [currentDate, setCurrentDate] = useState('');
  const [errorMsg, setErrorMsg] = useState(null);
  const [prayerTimes, setPrayerTimes] = useState(null);
  const [nextPrayer, setNextPrayer] = useState('');
  const [loading, setLoading] = useState(true);
  const [qiblaDirection, setQiblaDirection] = useState(0);
  const [countdownStr, setCountdownStr] = useState('');
  const [isAzanEnabled, setIsAzanEnabled] = useState(true);
  const [monthlyCalendarData, setMonthlyCalendarData] = useState(null);

  const [magnetometerData, setMagnetometerData] = useState(0);
  const rotateAnim = useRef(new Animated.Value(0)).current;
  const hasVibrated = useRef(false);
  useEffect(() => {
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    const today = new Date();
    setCurrentDate(today.toLocaleDateString(selectedLanguage === 'ar' ? 'ar-EG' : 'en-US', options));
    registerForPushNotificationsAsync();
    AsyncStorage.getItem('azan_enabled').then((val) => {
      if (val !== null) setIsAzanEnabled(JSON.parse(val));
    });
  }, [selectedLanguage]);

  const registerForPushNotificationsAsync = async () => {
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('prayer-channel', {
        name: 'Prayer Times Notifications',
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern:[ 0, 250, 250, 250 ],
        lightColor: '#D4AF37',
        sound: 'azan.mp3',
      });
    }
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;
    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }
  };

  const toggleAzanSound = async (value) => {
    setIsAzanEnabled(value);
    await AsyncStorage.setItem('azan_enabled', JSON.stringify(value));
    if (!value) {
      await Notifications.cancelAllScheduledNotificationsAsync();
    } else {
      if (monthlyCalendarData) {
        const todayDOM = new Date().getDate();
        await schedulePreciseWeeklyNotifications(monthlyCalendarData, todayDOM);
      } else {
        initializeApp(value);
      }
    }
  };

  const initializeApp = async (azanActiveOverride = isAzanEnabled) => {
    setLoading(true);
    setErrorMsg(null);
    let { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      setErrorMsg(t.errorLocation);
      setLoading(false);
      return;
    }
    try {
      let loc = await Location.getCurrentPositionAsync({});
      setLocation(loc);
      const lat = loc.coords.latitude;
      const lon = loc.coords.longitude;
      calculateQibla(lat, lon);

      let reverseGeocode = await Location.reverseGeocodeAsync(
        { latitude: lat, longitude: lon },
        { locale: selectedLanguage === 'ar' ? 'ar-EG' : 'en-US' }
      );
      if (reverseGeocode && reverseGeocode.length > 0) {
        const place = reverseGeocode[0];
        const city = place.city || place.district || place.subregion || place.name || '';
        const country = place.country || '';
        setCityName(city && country ? `${city}، ${country}` : city || country || t.unknownLocation);
      } else {
        setCityName(t.unknownLocation);
      }

      const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
      const now = new Date();
      const currentYear = now.getFullYear();
      const currentMonth = now.getMonth() + 1;

      const response = await fetch(
        `https://api.aladhan.com/v1/calendar/${currentYear}/${currentMonth}?latitude=${lat}&longitude=${lon}&timezonestring=${timezone}&iso8601=true`
      );
      const json = await response.json();

      if (json.data && Array.isArray(json.data)) {
        setMonthlyCalendarData(json.data);
        const todayDOM = now.getDate();
        const todayData = json.data[todayDOM - 1];
        if (todayData && todayData.timings) {
          const cleanTimings = {};
          const prayersToClean = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];
          prayersToClean.forEach((key) => {
            const rawTime = todayData.timings[key];
            cleanTimings[key] = rawTime && rawTime.includes('T')
              ? rawTime.split('T')[1].substring(0, 5)
              : (rawTime ? rawTime.substring(0, 5) : '00:00');
          });

          setPrayerTimes(cleanTimings);
          updateNextPrayerAndCountdown(cleanTimings);
        }

        if (azanActiveOverride) {
          await schedulePreciseWeeklyNotifications(json.data, todayDOM);
        }
      }
      setLoading(false);
    } catch (error) {
      setErrorMsg(t.errorFetch);
      setLoading(false);
    }
  };
  const schedulePreciseWeeklyNotifications = async (calendarData, startDayOfMonth) => {
    await Notifications.cancelAllScheduledNotificationsAsync();
    const now = new Date();
    const prayers = [{ id: 'Fajr' }, { id: 'Dhuhr' }, { id: 'Asr' }, { id: 'Maghrib' }, { id: 'Isha' }];

    for (let i = 0; i < 7; i++) {
      const targetIndex = (startDayOfMonth - 1) + i;
      if (targetIndex >= calendarData.length) break;

      const dayData = calendarData[targetIndex];
      if (!dayData || !dayData.timings) continue;

      for (let prayer of prayers) {
        const rawTime = dayData.timings[prayer.id];
        if (rawTime) {
          const timeStr = rawTime && rawTime.includes('T')
            ? rawTime.split('T')[1].substring(0, 5)
            : (rawTime ? rawTime.substring(0, 5) : '00:00');
          const [hours, minutes] = timeStr.split(':').map(Number);

          const prayerDate = new Date();
          prayerDate.setDate(now.getDate() + i);
          prayerDate.setHours(hours, minutes, 0, 0);

          const diffMs = prayerDate.getTime() - now.getTime();

          if (diffMs > 0) {
            const secondsTrigger = Math.floor(diffMs / 1000);

            await Notifications.scheduleNotificationAsync({
              content: {
                title: `${t.notificationTitle}${t[prayer.id]}`,
                body: t.notificationBody,
                sound: 'azan.mp3',
                android: {
                  channelId: 'prayer-channel',
                  sound: 'azan.mp3',
                }
              },
              trigger: { seconds: secondsTrigger },
            });
          }
        }
      }
    }
  };

  useEffect(() => {
    initializeApp();
    let magnetometerSubscription = null;
    Magnetometer.setUpdateInterval(100);
    magnetometerSubscription = Magnetometer.addListener((data) => {
      let angle = 0;
      if (data) {
        let { x, y } = data;
        angle = Math.atan2(y, x) * (180 / Math.PI);
        angle = angle - 90;
        if (angle < 0) angle += 360;
      }
      setMagnetometerData(Math.round(angle));
    });
    return () => {
      if (magnetometerSubscription) magnetometerSubscription.remove();
    };
  }, []);

  useEffect(() => {
    if (!prayerTimes) return;
    const timer = setInterval(() => {
      updateNextPrayerAndCountdown(prayerTimes);
    }, 1000);
    return () => clearInterval(timer);
  }, [prayerTimes]);

  const calculateQibla = (latitude, longitude) => {
    const phiK = (MECCA_LAT * Math.PI) / 180;
    const lambdaK = (MECCA_LON * Math.PI) / 180;
    const phi = (latitude * Math.PI) / 180;
    const lambda = (longitude * Math.PI) / 180;
    const y = Math.sin(lambdaK - lambda);
    const x = Math.cos(phi) * Math.tan(phiK) - Math.sin(phi) * Math.cos(lambdaK - lambda);
    let qiblaAngle = (Math.atan2(y, x) * 180) / Math.PI;
    if (qiblaAngle < 0) qiblaAngle += 360;
    setQiblaDirection(Math.round(qiblaAngle));
  };

  const updateNextPrayerAndCountdown = (timings) => {
    const now = new Date();
    const prayers = [
      { id: 'Fajr', name: t.Fajr },
      { id: 'Dhuhr', name: t.Dhuhr },
      { id: 'Asr', name: t.Asr },
      { id: 'Maghrib', name: t.Maghrib },
      { id: 'Isha', name: t.Isha }
    ];
    let foundNext = false;
    let targetTime = null;
    let nextPrayerId = 'Fajr';

    for (let prayer of prayers) {
      const timeStr = timings[prayer.id];
      if (timeStr) {
        const [hours, minutes] = timeStr.split(':').map(Number);
        const prayerDate = new Date();
        prayerDate.setHours(hours, minutes, 0, 0);
        if (prayerDate > now) {
          nextPrayerId = prayer.id;
          targetTime = prayerDate;
          foundNext = true;
          break;
        }
      }
    }
    if (!foundNext) {
      nextPrayerId = 'Fajr';
      const [hours, minutes] = timings['Fajr'].split(':').map(Number);
      targetTime = new Date();
      targetTime.setDate(targetTime.getDate() + 1);
      targetTime.setHours(hours, minutes, 0, 0);
    }
    setNextPrayer(nextPrayerId);

    const diffMs = targetTime - now;
    const totalSecs = Math.floor(diffMs / 1000);
    const hours = Math.floor(totalSecs / 3600);
    const minutes = Math.floor((totalSecs % 3600) / 60);
    const seconds = totalSecs % 60;
    const formattedHours = String(hours).padStart(2, '0');
    const formattedMins = String(minutes).padStart(2, '0');
    const formattedSecs = String(seconds).padStart(2, '0');
    setCountdownStr(`${formattedHours}:${formattedMins}:${formattedSecs}`);
  };

  useEffect(() => {
    Animated.timing(rotateAnim, {
      toValue: magnetometerData,
      duration: 100,
      useNativeDriver: true,
    }).start();

    const isCorrect = Math.abs(magnetometerData - qiblaDirection) <= 4 ||
                      Math.abs(magnetometerData - qiblaDirection) >= 356;

    if (isCorrect) {
      if (!hasVibrated.current) {
        Vibration.vibrate(100);
        hasVibrated.current = true;
      }
    } else {
      hasVibrated.current = false;
    }
  }, [magnetometerData, qiblaDirection]);

  const compassRotation = rotateAnim.interpolate({
    inputRange:[0, 360],
    outputRange: ['0deg', '-360deg']
  });

  const qiblaArrowRotation = rotateAnim.interpolate({
    inputRange:[0, 360],
    outputRange: [`${qiblaDirection}deg`, `${qiblaDirection - 360}deg`]
  });

  const getPrayerLocalizedName = (id) => {
    return t[id] || id;
  };
  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <StatusBar barStyle="light-content" />
        <ActivityIndicator size="large" color="#D4AF37" />
        <Text style={styles.loadingText}>{t.loading}</Text>
      </View>
    );
  }

  if (errorMsg) {
    return (
      <View style={styles.loadingContainer}>
        <MaterialCommunityIcons name="map-marker-off" size={60} color="#ff6b6b" />
        <Text style={[styles.loadingText, { color: '#ff6b6b', textAlign: 'center', paddingHorizontal: 30, marginTop: 10 }]}>
          {errorMsg}
        </Text>
        <TouchableOpacity style={styles.retryButton} onPress={() => initializeApp()}>
          <Text style={styles.retryButtonText}>{t.retry}</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const prayerList = [
    { id: 'Fajr', icon: 'weather-sunset-up' },
    { id: 'Dhuhr', icon: 'weather-sunny' },
    { id: 'Asr', icon: 'weather-sunny-alert' },
    { id: 'Maghrib', icon: 'weather-sunset' },
    { id: 'Isha', icon: 'weather-night' },
  ];

  const isCorrectDirection = Math.abs(magnetometerData - qiblaDirection) <= 4 ||
                             Math.abs(magnetometerData - qiblaDirection) >= 356;

  const isRtl = selectedLanguage === 'ar';
  const rowDirection = isRtl ? 'row-reverse' : 'row';

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 40 }}>
      <StatusBar barStyle="light-content" />
      <View style={styles.headerCard}>
        <View style={[styles.infoRow, { flexDirection: rowDirection }]}>
          <FontAwesome5 name="map-marker-alt" size={16} color="#D4AF37" style={isRtl ? { marginLeft: 8 } : { marginRight: 8 }} />
          <Text style={styles.cityNameText}>{cityName}</Text>
        </View>
        <View style={[styles.infoRow, { flexDirection: rowDirection }]}>
          <FontAwesome5 name="calendar-alt" size={12} color="#A3B8CC" style={isRtl ? { marginLeft: 6 } : { marginRight: 6 }} />
          <Text style={styles.dateText}>{currentDate}</Text>
        </View>
        <View style={styles.countdownContainer}>
          <Text style={styles.countdownLabel}>{t.countdownLabel} {getPrayerLocalizedName(nextPrayer)}</Text>
          <Text style={styles.countdownTime}>{countdownStr}</Text>
        </View>
      </View>

      <View style={styles.sectionCard}>
        <View style={[styles.sectionHeader, { flexDirection: rowDirection }]}>
          <FontAwesome5 name="compass" size={20} color="#D4AF37" style={isRtl ? { marginLeft: 8 } : { marginRight: 8 }} />
          <Text style={styles.sectionTitle}>{t.qiblaTitle}</Text>
        </View>
        <View style={[styles.compassWrapper, isCorrectDirection && styles.compassWrapperSuccess]}>
          <View style={[styles.topGuidePointer, isCorrectDirection && { borderBottomColor: '#2ec4b6' }]} />

          <Animated.View style={[styles.compassRing, { transform: [{ rotate: compassRotation }] }]}>
            <Text style={[styles.cardinalText, { top: 10, alignSelf: 'center' }]}>N</Text>
            <Text style={[styles.cardinalText, { bottom: 10, alignSelf: 'center' }]}>S</Text>
          </Animated.View>

          <Animated.View style={[styles.qiblaArrowContainer, { transform: [{ rotate: qiblaArrowRotation }] }]}>
            <FontAwesome5 name="kaaba" size={26} color="#D4AF37" style={styles.kaabaIconInside} />
            <FontAwesome5 name="long-arrow-alt-up" size={55} color="#D4AF37" />
          </Animated.View>
        </View>

        <Text style={[styles.directionTip, isCorrectDirection && styles.directionTipSuccess]}>
          {isCorrectDirection ? t.alignedSuccess : `${t.directionTip} (${qiblaDirection}°)`}
        </Text>
      </View>

      <View style={styles.sectionCard}>
        <View style={[styles.sectionHeader, { flexDirection: rowDirection }]}>
          <MaterialCommunityIcons name="clock-outline" size={22} color="#D4AF37" style={isRtl ? { marginLeft: 8 } : { marginRight: 8 }} />
          <Text style={styles.sectionTitle}>{t.prayerToday}</Text>
        </View>

        <View style={[styles.settingRow, { flexDirection: rowDirection }]}>
          <View style={[styles.prayerLeftInfo, { flexDirection: rowDirection }]}>
            <MaterialCommunityIcons
              name={isAzanEnabled ? "volume-high" : "volume-off"}
              size={22}
              color={isAzanEnabled ? "#D4AF37" : "#64748B"}
              style={isRtl ? { marginLeft: 10 } : { marginRight: 10 }}
            />
            <Text style={styles.prayerNameText}>{t.azanSoundLabel}</Text>
          </View>
          <Switch
            trackColor={{ false: '#334155', true: '#D4AF37' }}
            thumbColor={isAzanEnabled ? '#FFFFFF' : '#94A3B8'}
            onValueChange={toggleAzanSound}
            value={isAzanEnabled}
          />
        </View>

        {prayerList.map((prayer) => {
          const isNext = nextPrayer === prayer.id;
          return (
            <View key={prayer.id} style={[styles.prayerRow, { flexDirection: rowDirection }, isNext && styles.prayerRowActive]}>
              <View style={[styles.prayerLeftInfo, { flexDirection: rowDirection }]}>
                <MaterialCommunityIcons
                  name={prayer.icon}
                  size={24}
                  color={isNext ? '#D4AF37' : '#A3B8CC'}
                  style={isRtl ? { marginLeft: 12 } : { marginRight: 12 }}
                />
                <Text style={[styles.prayerNameText, isNext && styles.prayerTextActive]}>
                  {getPrayerLocalizedName(prayer.id)}
                </Text>
              </View>
              <Text style={[styles.prayerTimeText, isNext && styles.prayerTextActive]}>
                {prayerTimes ? prayerTimes[prayer.id] : '--:--'}
              </Text>
            </View>
          );
        })}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F172A',
    paddingTop: 50,
    paddingHorizontal: 16,
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: '#0F172A',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {
    color: '#A3B8CC',
    fontSize: 16,
    marginTop: 15,
    textAlign: 'center',
  },
  retryButton: {
    marginTop: 25,
    backgroundColor: '#D4AF37',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 25,
  },
  retryButtonText: {
    color: '#0F172A',
    fontSize: 15,
    fontWeight: 'bold',
  },
  headerCard: {
    backgroundColor: '#1E293B',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#334155',
  },
  infoRow: {
    alignItems: 'center',
    marginBottom: 8,
    width: '100%',
    justifyContent: 'center'
  },
  cityNameText: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: 'bold',
  },
  dateText: {
    color: '#A3B8CC',
    fontSize: 13,
  },
  countdownContainer: {
    marginTop: 15,
    alignItems: 'center',
    width: '100%',
    borderTopWidth: 1,
    borderTopColor: '#334155',
    paddingTop: 15,
  },
  countdownLabel: {
    color: '#A3B8CC',
    fontSize: 14,
    marginBottom: 5,
  },
  countdownTime: {
    color: '#D4AF37',
    fontSize: 38,
    fontWeight: 'bold',
    letterSpacing: 2,
  },
  sectionCard: {
    backgroundColor: '#1E293B',
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#334155',
  },
  sectionHeader: {
    alignItems: 'center',
    marginBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#334155',
    paddingBottom: 10,
    width: '100%',
  },
  sectionTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  settingRow: {
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#111827',
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 12,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#334155',
  },
  compassWrapper: {
    width: 240,
    height: 240,
    alignSelf: 'center',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
    marginVertical: 15,
    borderRadius: 120,
    borderWidth: 2,
    borderColor: '#334155',
  },
  compassWrapperSuccess: {
    borderColor: '#2ec4b6',
  },
  topGuidePointer: {
    position: 'absolute',
    top: -12,
    zIndex: 15,
    width: 0,
    height: 0,
    borderLeftWidth: 10,
    borderLeftColor: 'transparent',
    borderRightWidth: 10,
    borderRightColor: 'transparent',
    borderBottomWidth: 14,
    borderBottomColor: '#FF6B6B',
  },
  compassRing: {
    width: '100%',
    height: '100%',
    borderRadius: 120,
    backgroundColor: '#111827',
    position: 'relative',
  },
  cardinalText: {
    position: 'absolute',
    color: '#64748B',
    fontSize: 14,
    fontWeight: 'bold',
    width: '100%',
    textAlign: 'center',
  },
  qiblaArrowContainer: {
    position: 'absolute',
    width: 80,
    height: 120,
    justifyContent: 'center',
    alignItems: 'center',
    bottom: '43%',
    zIndex: 10,
  },
  kaabaIconInside: {
    position: 'absolute',
    top: -6,
    zIndex: 15,
  },
  directionTip: {
    color: '#A3B8CC',
    fontSize: 13,
    textAlign: 'center',
    marginTop: 15,
  },
  directionTipSuccess: {
    color: '#2ec4b6',
    fontWeight: 'bold',
  },
  prayerRow: {
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#334155',
    width: '100%',
  },
  prayerRowActive: {
    backgroundColor: '#334155',
    borderRadius: 12,
    paddingHorizontal: 12,
    borderBottomWidth: 0,
    marginVertical: 2,
  },
  prayerLeftInfo: {
    alignItems: 'center',
  },
  prayerNameText: {
    color: '#E2E8F0',
    fontSize: 15,
  },
  prayerTimeText: {
    color: '#E2E8F0',
    fontSize: 15,
    fontWeight: '600',
  },
  prayerTextActive: {
    color: '#D4AF37',
    fontWeight: 'bold',
  },
});
