class RandomDataGenerator {
  static generateConcert() {
    const venues = [
      'Olympic Stadium',
      'Arena City Hall',
      'Blue Note Club',
      'Grand Theater',
      'Rock Palace',
      'Jazz Corner',
      'Electronic Dome',
      'Symphony Hall'
    ];

    const titles = [
      'Rock Legends Tour',
      'Electronic Dreams Festival',
      'Jazz Night',
      'Classical Evening',
      'Pop Extravaganza',
      'Metal Mayhem',
      'Indie Showcase',
      'Hip-Hop Battle'
    ];

    const genres = [
      ['rock', 'classic rock'],
      ['electronic', 'techno', 'house'],
      ['jazz', 'blues', 'soul'],
      ['pop', 'dance'],
      ['metal', 'hard rock'],
      ['indie', 'alternative'],
      ['hip-hop', 'rap'],
      ['classical', 'symphony']
    ];

    const randomGenre = genres[Math.floor(Math.random() * genres.length)];
    const randomVenue = venues[Math.floor(Math.random() * venues.length)];
    const randomTitle = titles[Math.floor(Math.random() * titles.length)];

    // Случайная дата в будущем (от 1 до 180 дней)
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + Math.floor(Math.random() * 180) + 1);

    return {
      artistId: this.generateArtistId(),
      title: `${randomTitle} ${new Date().getFullYear()}`,
      venue: randomVenue,
      date: futureDate.toISOString(),
      ticketPrice: Math.round((Math.random() * 100 + 20) * 100) / 100,
      availableSeats: Math.floor(Math.random() * 2000) + 100,
      isSoldOut: Math.random() < 0.2,
      genres: randomGenre
    };
  }

  static generateArtist() {
    const names = [
      'The Thunderbolts',
      'DJ Neon Pulse',
      'Sarah Blue Quartet',
      'Electric Harmony',
      'Rock Revolution',
      'Jazz Masters',
      'Symphony Elite',
      'Urban Beats'
    ];

    const countries = [
      'United Kingdom',
      'USA',
      'Germany',
      'France',
      'Japan',
      'Russia',
      'Canada',
      'Australia'
    ];

    const genres = [
      ['rock', 'classic rock', 'hard rock'],
      ['electronic', 'techno', 'house'],
      ['jazz', 'blues', 'soul'],
      ['pop', 'dance'],
      ['metal', 'hard rock'],
      ['indie', 'alternative'],
      ['hip-hop', 'rap'],
      ['classical', 'symphony']
    ];

    const randomName = names[Math.floor(Math.random() * names.length)];
    const randomCountry = countries[Math.floor(Math.random() * countries.length)];
    const randomGenre = genres[Math.floor(Math.random() * genres.length)];
    const currentYear = new Date().getFullYear();
    const foundedYear = currentYear - Math.floor(Math.random() * 50) - 5;

    // Последнее выступление в прошлом (от 1 до 90 дней назад)
    const lastPerformance = new Date();
    lastPerformance.setDate(lastPerformance.getDate() - Math.floor(Math.random() * 90) - 1);

    return {
      name: randomName,
      country: randomCountry,
      foundedYear: foundedYear,
      isActive: Math.random() < 0.8,
      genres: randomGenre,
      upcomingConcerts: Math.floor(Math.random() * 30),
      lastPerformance: lastPerformance.toISOString()
    };
  }

  static generateArtistId() {
    const ids = [
      'a1b2c3d4-1111-2222-3333-444444444444',
      'b2c3d4e5-2222-3333-4444-555555555555',
      'c3d4e5f6-3333-4444-5555-666666666666',
      'd4e5f6g7-4444-5555-6666-777777777777'
    ];
    return ids[Math.floor(Math.random() * ids.length)];
  }

  static updateConcert(existingConcert, updates) {
    // Если updates пустой, генерируем новые данные
    if (Object.keys(updates).length === 0) {
      return this.generateConcert();
    }
    return updates;
  }

  static updateArtist(existingArtist, updates) {
    // Если updates пустой, генерируем новые данные
    if (Object.keys(updates).length === 0) {
      return this.generateArtist();
    }
    return updates;
  }
}

module.exports = RandomDataGenerator;
