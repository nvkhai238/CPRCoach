// Turn a GPS fix into something a rescuer can read out or send to the dispatcher.

/** Decimal coordinates rounded to about 1 m, a maps link, and accuracy in whole metres. */
export function formatLocation({ latitude, longitude, accuracy }) {
  const lat = latitude.toFixed(5), lon = longitude.toFixed(5);
  return {
    coords: `${lat}, ${lon}`,
    url: `https://maps.google.com/?q=${lat},${lon}`,
    accuracy: Math.round(accuracy ?? 0)
  };
}

/** Promise wrapper around the Geolocation API with a high-accuracy, bounded wait. */
export function locate(geo = globalThis.navigator?.geolocation) {
  return new Promise((resolve, reject) => {
    if (!geo) return reject(new Error('unsupported'));
    geo.getCurrentPosition(p => resolve(formatLocation(p.coords)), reject,
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 30000 });
  });
}
