export default {
  analytics: {
    provider: 'plausible', // 'plausible' or 'ga' or null
    domain: '', // set to your domain (e.g., 'example.com') to enable Plausible
    gaMeasurementId: '', // set if using Google Analytics (G-...)
  },
  feedback: {
    endpoint: '/api/feedback',
  },
}
