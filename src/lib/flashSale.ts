export interface FlashSaleState {
  isLive: boolean;
  timeRemainingSeconds: number; // seconds left if live, or seconds until next window
  formattedTimeRemaining: string; // HH:MM:SS
  currentKolkataTime: string;
  isSimulated: boolean;
}

/**
 * Returns current date/time in Asia/Kolkata (IST = UTC + 5:30)
 */
export function getKolkataDate(): Date {
  const now = new Date();
  // IST is exactly UTC + 5 hours 30 minutes
  const utcMilliseconds = now.getTime() + now.getTimezoneOffset() * 60000;
  const istOffset = 5.5 * 3600000;
  return new Date(utcMilliseconds + istOffset);
}

/**
 * Checks if the current time falls inside the 19:00:00 - 19:59:59 Asia/Kolkata window
 */
export function getFlashSaleStatus(simulateActive = false): FlashSaleState {
  if (simulateActive) {
    // Simulated active state for testing/demo
    return {
      isLive: true,
      timeRemainingSeconds: 2345,
      formattedTimeRemaining: '00:39:05',
      currentKolkataTime: '19:20:55 IST (Simulated)',
      isSimulated: true,
    };
  }

  const kolkataNow = getKolkataDate();
  const hours = kolkataNow.getHours();
  const minutes = kolkataNow.getMinutes();
  const seconds = kolkataNow.getSeconds();

  const formattedKolkata = kolkataNow.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }) + ' IST';

  // Flash sale window: 19:00:00 to 19:59:59
  const isLive = hours === 19;

  let secondsRemaining = 0;
  if (isLive) {
    // Seconds until 20:00:00
    const secondsPassedInHour = minutes * 60 + seconds;
    secondsRemaining = 3600 - secondsPassedInHour;
  } else {
    // Seconds until next 19:00:00
    let targetKolkata = new Date(kolkataNow);
    if (hours >= 20) {
      // Tomorrow at 19:00
      targetKolkata.setDate(targetKolkata.getDate() + 1);
    }
    targetKolkata.setHours(19, 0, 0, 0);
    secondsRemaining = Math.max(0, Math.floor((targetKolkata.getTime() - kolkataNow.getTime()) / 1000));
  }

  const h = Math.floor(secondsRemaining / 3600);
  const m = Math.floor((secondsRemaining % 3600) / 60);
  const s = secondsRemaining % 60;
  const formattedTimeRemaining = `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;

  return {
    isLive,
    timeRemainingSeconds: secondsRemaining,
    formattedTimeRemaining,
    currentKolkataTime: formattedKolkata,
    isSimulated: false,
  };
}
