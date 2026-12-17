// Images pulled from the public GitHub repos (architecture diagrams and app screenshots).
// 'diagram' images have light backgrounds, so they sit in a white frame; 'phone' images are app screens.
export type Shot = { src: string; alt: string; caption: string; kind: 'diagram' | 'phone' | 'wide' };

export const projectMedia: Record<string, { cover: { src: string; alt: string; light: boolean }; shots: Shot[] }> = {
  sentinelbank: {
    cover: { src: '/projects/sentinelbank/banner.png', alt: 'SentinelBank banner: the transfer state machine with idempotency keys, outbox and saga', light: false },
    shots: [
      {
        src: '/projects/sentinelbank/architecture.svg',
        alt: 'SentinelBank architecture: clients, API gateway, nine Spring Boot services, Kafka, PostgreSQL, MongoDB and Ollama',
        caption: 'Clients reach nine Spring Boot services through the API gateway. Services talk over Kafka and run on Docker Compose.',
        kind: 'diagram',
      },
    ],
  },
  softlaunch: {
    cover: { src: '/projects/softlaunch/demo.png', alt: 'SoftLaunch app screens: free video day, chat, incoming call, video call', light: false },
    shots: [
      {
        src: '/projects/softlaunch/architecture.jpg',
        alt: 'SoftLaunch microservice system design with gateway, services, Kafka, Redis and AWS',
        caption: 'System design: the gateway checks the JWT and rate limits, then routes to user, match, discovery, chat and safety services over REST, gRPC and Kafka.',
        kind: 'diagram',
      },
      { src: '/projects/softlaunch/discover.jpg', alt: 'SoftLaunch discover screen', caption: 'Discover', kind: 'phone' },
      { src: '/projects/softlaunch/matches.jpg', alt: 'SoftLaunch matches screen', caption: 'Matches', kind: 'phone' },
      { src: '/projects/softlaunch/chat.jpg', alt: 'SoftLaunch chat screen', caption: 'Chat', kind: 'phone' },
      { src: '/projects/softlaunch/ringing.jpg', alt: 'SoftLaunch incoming call screen', caption: 'Incoming call', kind: 'phone' },
      { src: '/projects/softlaunch/profile.jpg', alt: 'SoftLaunch profile screen', caption: 'Profile', kind: 'phone' },
      { src: '/projects/softlaunch/desires.jpg', alt: 'SoftLaunch preferences screen', caption: 'Preferences', kind: 'phone' },
    ],
  },
  skillora: {
    cover: { src: '/projects/skillora/banner.png', alt: 'Skillora banner: API gateway, four services, Kafka events, Zipkin and ELK', light: false },
    shots: [
      {
        src: '/projects/skillora/system-design.png',
        alt: 'Skillora system design: API gateway, user, post, connections and notification services, Kafka, Zipkin and ELK',
        caption: 'System design: user, post, connections and notification services behind a gateway, with Kafka events, tracing and central logging.',
        kind: 'diagram',
      },
      { src: '/projects/skillora/database.png', alt: 'Skillora database design', caption: 'Database design: one database per service.', kind: 'diagram' },
    ],
  },
  bookingblock: {
    cover: { src: '/projects/bookingblock/banner.png', alt: 'BookingBlock banner: a room inventory grid with one locked room', light: false },
    shots: [
      { src: '/projects/bookingblock/booking-api.png', alt: 'BookingBlock booking API endpoints', caption: 'Booking API endpoints.', kind: 'diagram' },
      { src: '/projects/bookingblock/inventory-api.png', alt: 'BookingBlock inventory API endpoints', caption: 'Inventory API: the endpoints that stop overbooking.', kind: 'diagram' },
      { src: '/projects/bookingblock/hotel-api.png', alt: 'BookingBlock hotel API endpoints', caption: 'Hotel management API.', kind: 'diagram' },
    ],
  },
  'ci-cd-playground': {
    cover: { src: '/projects/ci-cd-playground/banner.png', alt: 'CI/CD Playground banner: git push, build, Docker, deploy to EC2', light: false },
    shots: [],
  },
  'kafka-location-tracking': {
    cover: { src: '/projects/kafka-location-tracking/banner.png', alt: 'Live Location with Kafka banner: producer, topic, consumer and a live route', light: false },
    shots: [],
  },
  noscambro: {
    cover: { src: '/projects/noscambro/banner.png', alt: 'NoScamBro banner: a recruiter email scam check', light: false },
    shots: [],
  },
};
