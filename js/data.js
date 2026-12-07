/**
 * HOTEL NILWALA — VERIFIED PROPERTY DATA & ADMIN CONFIGURATION
 * All hotel details, room categories, facilities, and landmark distances
 * are strictly sourced from official property info, Booking.com, and Agoda.
 */
window.HOTEL_NILWALA_DATA = {
  hotel: {
    name: 'Hotel Nilwala',
    established: 1992,
    tagline: 'Where the River Meets the Ocean',
    address: 'Galle Road, Kaluwamodara, Aluthgama, Sri Lanka',
    emails: ['hotelnilwala1993@gmail.com', 'shehanabey1@gmail.com'],
    phones: [
      { display: '+94 34 227 5017', href: 'tel:+94342275017' },
      { display: '0344 939 755', href: 'tel:+94344939755' },
      { display: '+94 777 470 529', href: 'tel:+94777470529' }
    ],
    whatsapp: {
      display: '0701708944',
      intl: '94701708944'
    },
    facebookUrl: 'https://www.facebook.com/p/Hotel-Nilwala-Aluthgama-100063777572714/',
    bookingUrl: 'https://www.booking.com/hotel/lk/nilwala-bentota2.html',
    agodaUrl: 'https://www.agoda.com/hotel-nilwala/hotel/bentota-lk.html',
    policies: {
      checkIn: '2:00 PM – 6:00 PM (Booking.com) · From 2:00 PM (Agoda)',
      checkOut: '11:00 AM – 11:30 AM',
      reception: 'Open until 10:00 PM (Agoda)',
      pets: 'Pets are not allowed',
      paymentNote: 'Cash accepted on property (Booking.com) · Request current rates directly',
      extraBed: 'Extra bed for adults (18+) upon request: US$4 per person, per night (Booking.com); cribs not available.'
    }
  },

  /**
   * Optional Backend Endpoints for Production Deployment:
   * Leave empty ('') when running as a static HTML/JS site;
   * email inquiries will prepare a verified mailto draft + copyable summary
   * and offer immediate WhatsApp dispatch without pretending silent delivery.
   */
  config: {
    emailEndpoint: '',
    reviewsEndpoint: '',
    adminPasscodeHint: 'Configured by hotel administrator.',
    adminUsername: 'HotelNilwala2026',
    adminPasscode: 'Hotelnilwala@2026'
  },

  gallery: [
    {
      src: 'assets/images/property/pool-river-view.jpg',
      caption: 'Infinity Pool Overlooking the River & Palms'
    },
    {
      src: 'assets/images/property/balcony-river-chairs.jpg',
      caption: 'Private Riverfront Balcony Seating'
    },
    {
      src: 'assets/images/property/sunset-river-boat.jpg',
      caption: 'Sunset Boat Safari & Calm Waterways'
    },
    {
      src: 'assets/images/property/balcony-pool-water.jpg',
      caption: 'Poolside & Covered Terrace View'
    }
  ],

  rooms: [
    {
      id: 'deluxe-double-balcony',
      name: 'Deluxe Double Room with Balcony and Sea View',
      badge: 'Verified · Booking.com & Agoda',
      size: '24 m² / 258 ft²',
      capacity: '2 Adults',
      bedType: '1 Full / Double Bed',
      views: 'Sea view, River view, Garden view',
      smoking: 'Non-smoking',
      shortDesc:
        'Bright air-conditioned riverfront double room featuring a private covered balcony and terrace with woven armchairs overlooking tropical palms, the infinity pool, and serene waterway views.',
      editableRateNote: 'Current rates & availability provided upon inquiry',
      amenities: [
        'Private Balcony & Terrace',
        'Sea, River & Garden Views',
        'Air Conditioning & Fan',
        'Private Bathroom (Bidet, Bath/Shower, Hairdryer)',
        'Flat-Screen TV & Satellite Channels',
        'Minibar & Electric Kettle',
        'Desk & Seating Area',
        'Outdoor Furniture & Dining Area',
        'Private Entrance & Ironing Facilities',
        'Upper Floors Accessible by Stairs Only'
      ],
      photos: [
        {
          src: 'assets/images/rooms/deluxe/deluxe-room-bed-desk.jpg',
          alt: 'Deluxe Double Room with Balcony and Sea View interior and balcony doors at Hotel Nilwala'
        },
        {
          src: 'assets/images/rooms/deluxe/deluxe-room-open-balcony.jpg',
          alt: 'Open wooden balcony doors from Deluxe Double Room overlooking the river at Hotel Nilwala'
        },
        {
          src: 'assets/images/rooms/deluxe/deluxe-room-balcony-logo.jpg',
          alt: 'Deluxe Double Room bed and furnished balcony overlooking the river'
        },
        {
          src: 'assets/images/property/balcony-pool-water.jpg',
          alt: 'View of the swimming pool and river from the Deluxe room balcony'
        },
        {
          src: 'assets/images/property/balcony-palms-ocean.jpg',
          alt: 'Covered balcony seating overlooking palm trees and coastal horizon'
        },
        {
          src: 'assets/images/property/porch-pool-view-logo.jpg',
          alt: 'Woven chairs and wooden coffee table on the river-view balcony'
        }
      ]
    },
    {
      id: 'superior-double',
      name: 'Superior Double Room',
      badge: 'Verified · Booking.com & Agoda',
      size: 'Editable by hotel administrator (not listed on Booking.com)',
      capacity: '2 Adults',
      bedType: '1 Queen Bed',
      views: 'High Floor Accommodation',
      smoking: 'Non-smoking',
      shortDesc:
        'Contemporary high-floor double room featuring a comfortable queen bed, coastal sea-turtle artwork, cove lighting, air conditioning, seating lounge chairs, and a dedicated tea and coffee station.',
      editableRateNote: 'Current rates & availability provided upon inquiry',
      amenities: [
        '1 Queen Bed (High Floor)',
        'Air Conditioning & Ceiling Fan',
        'Flat-Screen Wall-Mounted TV',
        'In-Room Lounge Seating & Coffee Table',
        'Electric Kettle Tea & Coffee Station',
        'Wardrobe, Mirror & Desk',
        'Telephone & Bedside Lighting',
        'Non-Smoking Room'
      ],
      photos: [
        {
          src: 'assets/images/rooms/superior/superior-room-main.jpg',
          alt: 'Superior Double Room with queen bed and light blue accents at Hotel Nilwala'
        },
        {
          src: 'assets/images/rooms/superior/superior-room-seating.jpg',
          alt: 'Superior Double Room seating corner and bed at Hotel Nilwala'
        },
        {
          src: 'assets/images/rooms/superior/superior-room-turtle-art.jpg',
          alt: 'Superior Double Room featuring sea turtle artwork and warm wooden flooring'
        },
        {
          src: 'assets/images/rooms/superior/superior-room-wide.jpg',
          alt: 'Wide interior view of Superior Double Room with ceiling fan and TV'
        },
        {
          src: 'assets/images/rooms/superior/superior-room-tea-station.jpg',
          alt: 'In-room electric kettle and tea and coffee station in Superior Double Room'
        },
        {
          src: 'assets/images/rooms/superior/superior-room-mirror-tv.jpg',
          alt: 'Full-length mirror and wall-mounted TV in Superior Double Room'
        }
      ]
    }
  ],

  verifiedRatings: {
    booking: { score: '8.8', max: '10', label: 'Excellent', count: 32 },
    agoda: { score: '8.5', max: '10', label: 'Excellent', count: 37 },
    breakdown: [
      { label: 'Staff Hospitality', score: 9.1 },
      { label: 'Cleanliness', score: 9.0 },
      { label: 'Value for Money', score: 8.8 },
      { label: 'Location', score: 8.7 },
      { label: 'Comfort', score: 8.4 },
      { label: 'Facilities', score: 8.1 }
    ]
  },

  nearbyAttractions: [
    {
      name: 'Bentota Beach',
      category: 'Beach Experience',
      distance: '200 m (Verified)',
      image: 'assets/images/property/aerial-river-ocean.jpg',
      alt: 'Aerial view of the Bentota river mouth meeting golden Bentota Beach and the Indian Ocean',
      desc: 'Just a short stroll from Hotel Nilwala lies Bentota Beach — celebrated for golden sand, warm Indian Ocean waves, and peaceful coastal sunsets.'
    },
    {
      name: 'Moragalla Beach',
      category: 'Beach Experience',
      distance: '800 m (Verified)',
      image: 'assets/images/property/aerial-bentota-peninsula.jpg',
      alt: 'Aerial coastline view of Bentota peninsula and neighboring palm-fringed shoreline',
      desc: 'A calm, reef-sheltered stretch of sandy coastline minutes away, ideal for relaxed swims and sunset beach walks.'
    },
    {
      name: 'Bentota Lake & River Safari',
      category: 'Boat Safari & River',
      distance: '2.1 km · Riverfront Access',
      image: 'assets/images/property/sunset-river-boat.jpg',
      alt: 'Calm river waterway at sunset with a boat crossing the water near Hotel Nilwala',
      desc: 'Explore serene mangrove waterways, river islands, and wildlife on guided boat safaris that Hotel Nilwala can arrange directly for guests.'
    },
    {
      name: 'Water Sports & Lagoon Activities',
      category: 'Water Sports',
      distance: 'On-Site & Nearby Coast',
      image: 'assets/images/property/sunset-coastline.jpg',
      alt: 'Golden evening reflection over calm coastal waters around Bentota and Aluthgama',
      desc: 'From canoeing and fishing to nearby coastal water sports such as windsurfing, diving, and snorkeling arranged with local operators.'
    },
    {
      name: 'Brief Garden by Bevis Bawa',
      category: 'Cultural Landmark',
      distance: '6 km (Verified)',
      image: null,
      desc: 'Lush tropical landscape garden and artistic sanctuary created by renowned Sri Lankan landscape artist Bevis Bawa.'
    },
    {
      name: 'Lunuganga Estate (Geoffrey Bawa)',
      category: 'Architectural Heritage',
      distance: '7 km (Verified)',
      image: null,
      desc: 'The historic country estate and lakeside garden masterpiece of celebrated Sri Lankan architect Geoffrey Bawa.'
    },
    {
      name: 'Kosgoda Turtle Hatchery',
      category: 'Wildlife Conservation',
      distance: '13 km (Verified)',
      image: null,
      desc: 'Coastal sea turtle conservation project dedicated to protecting endangered sea turtle nests and hatchlings.'
    },
    {
      name: 'Kalutara Bodhiya & Honduwa Island',
      category: 'Heritage & Island',
      distance: '17 km – 19 km (Verified)',
      image: null,
      desc: 'Visit the revered Kalutara Bodhiya stupa beside the Kalu Ganga bridge or plan a coastal day excursion to Honduwa Island.'
    }
  ]
};
