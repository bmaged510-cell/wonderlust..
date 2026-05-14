export function formatNumber(num) {
  if (!num && num !== 0) return 'N/A';
  return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

export function formatArea(area) {
  if (!area) return 'N/A';
  return `${formatNumber(area)} km²`;
}

export function formatPopulation(population) {
  if (!population) return 'N/A';
  return formatNumber(population);
}

export function getLocalTime(timezone) {
  try {
    const now = new Date();
    const options = {
      timeZone: timezone,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true
    };
    return now.toLocaleTimeString('en-US', options);
  } catch (error) {
    console.error('Error getting local time:', error);
    return 'N/A';
  }
}

export function getUTCOffset(timezone) {
  try {
    const now = new Date();
    const utcDate = new Date(now.toLocaleString('en-US', { timeZone: 'UTC' }));
    const tzDate = new Date(now.toLocaleString('en-US', { timeZone: timezone }));
    const offset = (tzDate.getTime() - utcDate.getTime()) / (1000 * 60 * 60);
    const sign = offset >= 0 ? '+' : '';
    return `UTC${sign}${offset.toFixed(2).replace('.00', ':00').replace('.50', ':30')}`;
  } catch (error) {
    console.error('Error getting UTC offset:', error);
    return 'UTC';
  }
}

export function updateLocalTimeClock(elementId, timezone) {
  const element = document.getElementById(elementId);
  if (!element) return;

  const updateTime = () => {
    element.textContent = getLocalTime(timezone);
  };

  updateTime();
  
  return setInterval(updateTime, 1000);
}

export function clearTimeClock(intervalId) {
  if (intervalId) {
    clearInterval(intervalId);
  }
}

export function isInArray(array, value) {
  return array && array.includes(value);
}

export function getFirstValue(data) {
  if (!data) return null;
  if (Array.isArray(data)) return data[0];
  if (typeof data === 'object') return Object.values(data)[0];
  return data;
}

export function cleanText(text) {
  if (!text) return '';
  return text.toString().trim();
}