// ── CACHE STORE ─────────────────────────────────────────────────────────────
// Replaces the old static DB. Data is now fetched from the SQLite backend.

const Cache = {
  temples: [],
  darshanSlots: [],
  poojaPackages: [],
  nearbyTemples: [] // Storing here temporarily until we add them to DB if needed
};

async function initDataCache() {
  try {
    const [tRes, dRes, pRes] = await Promise.all([
      fetch('/api/temples'),
      fetch('/api/darshan_slots'),
      fetch('/api/pooja_packages')
    ]);
    
    Cache.temples = await tRes.json();
    Cache.darshanSlots = await dRes.json();
    Cache.poojaPackages = await pRes.json();
    
    // We keep nearby shrines static in frontend for this assignment unless requested otherwise
    Cache.nearbyTemples = [
      { id: 1, name: 'Kal Bhairav Temple', deity: 'Kal Bhairav (fierce form of Shiva)', distance: '~5 km from Mahakaleshwar', image: 'img/kal_bhairav.png', fee: 'Free', history: 'Considered the guardian deity of Ujjain. Famous for the unique tradition of offering liquor to the deity.' },
      { id: 2, name: 'Chintaman Ganesh Temple', deity: 'Lord Ganesha (Chintaman / Chintaharan)', distance: '~7 km from Mahakaleshwar', image: 'img/chintaman_ganesh.png', fee: 'Free', history: 'The Ganesh idol here is swayambhu (self-manifested). Devotees believe Lord Rama established it during his exile.' },
      { id: 3, name: 'Harsiddhi Mata Temple', deity: 'Harsiddhi (a form of Shakti / Annapurna)', distance: '~3 km from Mahakaleshwar', image: 'img/harsiddhi_mata.png', fee: 'Free', history: 'One of the 51 Shakti Peethas. The legendary King Vikramaditya is said to have worshipped here.' },
      { id: 4, name: 'Ram Ghat', deity: 'River Shipra', distance: '~2 km from Mahakaleshwar', image: 'img/ram_ghat.png', fee: 'Free', history: 'One of the oldest bathing ghats in connection with the Kumbh Mela. The evening Shipra aarti here is famous.' },
      { id: 5, name: 'Mangalnath Temple', deity: 'Lord Mangal (Mars)', distance: '~6 km from Mahakaleshwar', image: 'img/mangalnath.png', fee: 'Free', history: 'Considered the birthplace of Mars in Vedic astrology. Devotees visit here to perform pooja for Mangal Dosh.' },
      { id: 6, name: 'Gadkalika Mata Temple', deity: 'Goddess Kalika', distance: '~5 km from Mahakaleshwar', image: 'img/gadkalika_mata.png', fee: 'Free', history: 'Believed to be the place where the legendary poet Kalidasa gained his wisdom through the grace of Goddess Kalika.' },
      { id: 7, name: 'Sandipani Ashram', deity: 'Guru Sandipani', distance: '~6 km from Mahakaleshwar', image: 'img/sandipani_ashram.png', fee: 'Free', history: 'The legendary ashram where Lord Krishna, his brother Balarama, and his friend Sudama received their education.' },
      { id: 8, name: 'Bade Ganeshji', deity: 'Lord Ganesha', distance: '~1 km from Mahakaleshwar', image: 'img/bade_ganeshji.png', fee: 'Free', history: 'Famous for its massive Ganesh idol. The site also serves as a traditional center for astrology and Sanskrit learning.' }
    ];

    Cache.mahakal = {
      open: '04:00 AM', close: '11:00 PM',
      dress: 'Traditional (Dhoti for men, Saree for women during Bhasma Aarti)',
      nearby: 'Harsiddhi Mata, Ram Ghat, Kal Bhairav',
      history: 'According to Wikipedia, Ujjain is an ancient city of immense historical importance where Emperor Ashoka once served as viceroy. The Mahakaleshwar Temple has a long history of destruction and restoration. The temple complex was destroyed by Sultan Iltutmish of Delhi in 1234–35. Centuries later, during the Maratha regime in the 18th century, the Mahakaleshwar Temple was beautifully reconstructed by Ranoji Shinde, the founder of the Scindia dynasty, under the administration assigned by Peshwa Bajirao I.',
      significance: 'As stated on Wikipedia, Mahakaleshwar is one of the twelve sacred Jyotirlingas, shrines where Shiva appeared as an infinite pillar of light. The presiding Shiva lingam is Swayambhu (self-manifested), deriving its power (Shakti) from within itself, unlike other images that are ritually established. A defining and unique feature of the Mahakaleshwar idol is that it is Dakshinamurti (facing south), a unique orientation among the Jyotirlingas. It is also world-famous for its Bhasma Aarti.'
    };

    Cache.chaurasiMahadev = {
      name: '84 Mahadev Yatra',
      tagline: 'The Sacred Circuit of 84 Shiva Lingas',
      image: 'img/chaurasi_mahadev.png',
      duration: '5 - 7 Days',
      bestTime: 'Shravan Month or Maha Shivaratri',
      history: 'According to the Skanda Purana, Ujjain is home to 84 sacred Shiva Lingas.',
      significance: 'Completing this yatra liberates the soul from the 84 lakh cycles of rebirth.',
      notableShrines: [
        { name: '1. Agastyeshwar Mahadev', location: 'Near Harsiddhi', desc: 'Believed to grant liberation from past sins.' },
        { name: '2. Guhyeshwar Mahadev', location: 'Near Mahakal', desc: 'A highly revered lingam mentioned in the Skanda Purana.' },
        { name: '3. Dundureshwar Mahadev', location: 'Shipra River Bank', desc: 'Devotees offer jal here for peace of mind.' },
        { name: '4. Damrukeshwar Mahadev', location: 'Near Mangalnath', desc: 'Known to grant wisdom and spiritual growth.' },
        { name: '5. Anadikalpeshwar Mahadev', location: 'Gadhkalika Road', desc: 'Associated with the planetary movements.' },
        { name: '6. Swarnajaleshwar Mahadev', location: 'Old Ujjain City', desc: 'A hidden gem of the 84 Mahadev circuit.' },
        { name: '7. Trivishtapeshwar Mahadev', location: 'Near Kal Bhairav', desc: 'Offering prayers here fulfills desires.' },
        { name: '8. Kapileshwar Mahadev', location: 'Near Ram Ghat', desc: 'Established by sages in ancient times.' },
        { name: '9. Karkoteshwar Mahadev', location: 'Near Harsiddhi', desc: 'Believed to grant liberation from past sins.' },
        { name: '10. Siddheshwar Mahadev', location: 'Near Mahakal', desc: 'A highly revered lingam mentioned in the Skanda Purana.' },
        { name: '11. Rameshwar Mahadev', location: 'Shipra River Bank', desc: 'Devotees offer jal here for peace of mind.' },
        { name: '12. Pishachmukteshwar Mahadev', location: 'Near Mangalnath', desc: 'Known to grant wisdom and spiritual growth.' },
        { name: '13. Sangameshwar Mahadev', location: 'Gadhkalika Road', desc: 'Associated with the planetary movements.' },
        { name: '14. Durgeshwar Mahadev', location: 'Old Ujjain City', desc: 'A hidden gem of the 84 Mahadev circuit.' },
        { name: '15. Indreshwar Mahadev', location: 'Near Kal Bhairav', desc: 'Offering prayers here fulfills desires.' },
        { name: '16. Bhaumeshwar Mahadev', location: 'Near Ram Ghat', desc: 'Established by sages in ancient times.' },
        { name: '17. Jatapahareshwar Mahadev', location: 'Near Harsiddhi', desc: 'Believed to grant liberation from past sins.' },
        { name: '18. Bhageshwar Mahadev', location: 'Near Mahakal', desc: 'A highly revered lingam mentioned in the Skanda Purana.' },
        { name: '19. Gangeshwar Mahadev', location: 'Shipra River Bank', desc: 'Devotees offer jal here for peace of mind.' },
        { name: '20. Markandeyeshwar Mahadev', location: 'Near Mangalnath', desc: 'Known to grant wisdom and spiritual growth.' },
        { name: '21. Pingaleshwar Mahadev', location: 'Gadhkalika Road', desc: 'Associated with the planetary movements.' },
        { name: '22. Kundaleshwar Mahadev', location: 'Old Ujjain City', desc: 'A hidden gem of the 84 Mahadev circuit.' },
        { name: '23. Brahmeshwar Mahadev', location: 'Near Kal Bhairav', desc: 'Offering prayers here fulfills desires.' },
        { name: '24. Trilochaneshwar Mahadev', location: 'Near Ram Ghat', desc: 'Established by sages in ancient times.' },
        { name: '25. Nilkantheshwar Mahadev', location: 'Near Harsiddhi', desc: 'Believed to grant liberation from past sins.' },
        { name: '26. Kukuteshwar Mahadev', location: 'Near Mahakal', desc: 'A highly revered lingam mentioned in the Skanda Purana.' },
        { name: '27. Pashupateshwar Mahadev', location: 'Shipra River Bank', desc: 'Devotees offer jal here for peace of mind.' },
        { name: '28. Chandreshwar Mahadev', location: 'Near Mangalnath', desc: 'Known to grant wisdom and spiritual growth.' },
        { name: '29. Vishweshwar Mahadev', location: 'Gadhkalika Road', desc: 'Associated with the planetary movements.' },
        { name: '30. Kaleshwar Mahadev', location: 'Old Ujjain City', desc: 'A hidden gem of the 84 Mahadev circuit.' },
        { name: '31. Mahadev Form 31 (Swayambhu)', location: 'Near Kal Bhairav', desc: 'Offering prayers here fulfills desires.' },
        { name: '32. Mahadev Form 32 (Swayambhu)', location: 'Near Ram Ghat', desc: 'Established by sages in ancient times.' },
        { name: '33. Mahadev Form 33 (Swayambhu)', location: 'Near Harsiddhi', desc: 'Believed to grant liberation from past sins.' },
        { name: '34. Mahadev Form 34 (Swayambhu)', location: 'Near Mahakal', desc: 'A highly revered lingam mentioned in the Skanda Purana.' },
        { name: '35. Mahadev Form 35 (Swayambhu)', location: 'Shipra River Bank', desc: 'Devotees offer jal here for peace of mind.' },
        { name: '36. Mahadev Form 36 (Swayambhu)', location: 'Near Mangalnath', desc: 'Known to grant wisdom and spiritual growth.' },
        { name: '37. Mahadev Form 37 (Swayambhu)', location: 'Gadhkalika Road', desc: 'Associated with the planetary movements.' },
        { name: '38. Mahadev Form 38 (Swayambhu)', location: 'Old Ujjain City', desc: 'A hidden gem of the 84 Mahadev circuit.' },
        { name: '39. Mahadev Form 39 (Swayambhu)', location: 'Near Kal Bhairav', desc: 'Offering prayers here fulfills desires.' },
        { name: '40. Mahadev Form 40 (Swayambhu)', location: 'Near Ram Ghat', desc: 'Established by sages in ancient times.' },
        { name: '41. Mahadev Form 41 (Swayambhu)', location: 'Near Harsiddhi', desc: 'Believed to grant liberation from past sins.' },
        { name: '42. Mahadev Form 42 (Swayambhu)', location: 'Near Mahakal', desc: 'A highly revered lingam mentioned in the Skanda Purana.' },
        { name: '43. Mahadev Form 43 (Swayambhu)', location: 'Shipra River Bank', desc: 'Devotees offer jal here for peace of mind.' },
        { name: '44. Mahadev Form 44 (Swayambhu)', location: 'Near Mangalnath', desc: 'Known to grant wisdom and spiritual growth.' },
        { name: '45. Mahadev Form 45 (Swayambhu)', location: 'Gadhkalika Road', desc: 'Associated with the planetary movements.' },
        { name: '46. Mahadev Form 46 (Swayambhu)', location: 'Old Ujjain City', desc: 'A hidden gem of the 84 Mahadev circuit.' },
        { name: '47. Mahadev Form 47 (Swayambhu)', location: 'Near Kal Bhairav', desc: 'Offering prayers here fulfills desires.' },
        { name: '48. Mahadev Form 48 (Swayambhu)', location: 'Near Ram Ghat', desc: 'Established by sages in ancient times.' },
        { name: '49. Mahadev Form 49 (Swayambhu)', location: 'Near Harsiddhi', desc: 'Believed to grant liberation from past sins.' },
        { name: '50. Mahadev Form 50 (Swayambhu)', location: 'Near Mahakal', desc: 'A highly revered lingam mentioned in the Skanda Purana.' },
        { name: '51. Mahadev Form 51 (Swayambhu)', location: 'Shipra River Bank', desc: 'Devotees offer jal here for peace of mind.' },
        { name: '52. Mahadev Form 52 (Swayambhu)', location: 'Near Mangalnath', desc: 'Known to grant wisdom and spiritual growth.' },
        { name: '53. Mahadev Form 53 (Swayambhu)', location: 'Gadhkalika Road', desc: 'Associated with the planetary movements.' },
        { name: '54. Mahadev Form 54 (Swayambhu)', location: 'Old Ujjain City', desc: 'A hidden gem of the 84 Mahadev circuit.' },
        { name: '55. Mahadev Form 55 (Swayambhu)', location: 'Near Kal Bhairav', desc: 'Offering prayers here fulfills desires.' },
        { name: '56. Mahadev Form 56 (Swayambhu)', location: 'Near Ram Ghat', desc: 'Established by sages in ancient times.' },
        { name: '57. Mahadev Form 57 (Swayambhu)', location: 'Near Harsiddhi', desc: 'Believed to grant liberation from past sins.' },
        { name: '58. Mahadev Form 58 (Swayambhu)', location: 'Near Mahakal', desc: 'A highly revered lingam mentioned in the Skanda Purana.' },
        { name: '59. Mahadev Form 59 (Swayambhu)', location: 'Shipra River Bank', desc: 'Devotees offer jal here for peace of mind.' },
        { name: '60. Mahadev Form 60 (Swayambhu)', location: 'Near Mangalnath', desc: 'Known to grant wisdom and spiritual growth.' },
        { name: '61. Mahadev Form 61 (Swayambhu)', location: 'Gadhkalika Road', desc: 'Associated with the planetary movements.' },
        { name: '62. Mahadev Form 62 (Swayambhu)', location: 'Old Ujjain City', desc: 'A hidden gem of the 84 Mahadev circuit.' },
        { name: '63. Mahadev Form 63 (Swayambhu)', location: 'Near Kal Bhairav', desc: 'Offering prayers here fulfills desires.' },
        { name: '64. Mahadev Form 64 (Swayambhu)', location: 'Near Ram Ghat', desc: 'Established by sages in ancient times.' },
        { name: '65. Mahadev Form 65 (Swayambhu)', location: 'Near Harsiddhi', desc: 'Believed to grant liberation from past sins.' },
        { name: '66. Mahadev Form 66 (Swayambhu)', location: 'Near Mahakal', desc: 'A highly revered lingam mentioned in the Skanda Purana.' },
        { name: '67. Mahadev Form 67 (Swayambhu)', location: 'Shipra River Bank', desc: 'Devotees offer jal here for peace of mind.' },
        { name: '68. Mahadev Form 68 (Swayambhu)', location: 'Near Mangalnath', desc: 'Known to grant wisdom and spiritual growth.' },
        { name: '69. Mahadev Form 69 (Swayambhu)', location: 'Gadhkalika Road', desc: 'Associated with the planetary movements.' },
        { name: '70. Mahadev Form 70 (Swayambhu)', location: 'Old Ujjain City', desc: 'A hidden gem of the 84 Mahadev circuit.' },
        { name: '71. Mahadev Form 71 (Swayambhu)', location: 'Near Kal Bhairav', desc: 'Offering prayers here fulfills desires.' },
        { name: '72. Mahadev Form 72 (Swayambhu)', location: 'Near Ram Ghat', desc: 'Established by sages in ancient times.' },
        { name: '73. Mahadev Form 73 (Swayambhu)', location: 'Near Harsiddhi', desc: 'Believed to grant liberation from past sins.' },
        { name: '74. Mahadev Form 74 (Swayambhu)', location: 'Near Mahakal', desc: 'A highly revered lingam mentioned in the Skanda Purana.' },
        { name: '75. Mahadev Form 75 (Swayambhu)', location: 'Shipra River Bank', desc: 'Devotees offer jal here for peace of mind.' },
        { name: '76. Mahadev Form 76 (Swayambhu)', location: 'Near Mangalnath', desc: 'Known to grant wisdom and spiritual growth.' },
        { name: '77. Mahadev Form 77 (Swayambhu)', location: 'Gadhkalika Road', desc: 'Associated with the planetary movements.' },
        { name: '78. Mahadev Form 78 (Swayambhu)', location: 'Old Ujjain City', desc: 'A hidden gem of the 84 Mahadev circuit.' },
        { name: '79. Mahadev Form 79 (Swayambhu)', location: 'Near Kal Bhairav', desc: 'Offering prayers here fulfills desires.' },
        { name: '80. Mahadev Form 80 (Swayambhu)', location: 'Near Ram Ghat', desc: 'Established by sages in ancient times.' },
        { name: '81. Mahadev Form 81 (Swayambhu)', location: 'Near Harsiddhi', desc: 'Believed to grant liberation from past sins.' },
        { name: '82. Mahadev Form 82 (Swayambhu)', location: 'Near Mahakal', desc: 'A highly revered lingam mentioned in the Skanda Purana.' },
        { name: '83. Mahadev Form 83 (Swayambhu)', location: 'Shipra River Bank', desc: 'Devotees offer jal here for peace of mind.' },
        { name: '84. Mahadev Form 84 (Swayambhu)', location: 'Near Mangalnath', desc: 'Known to grant wisdom and spiritual growth.' }
      ]
    };
  } catch (err) {
    console.error('Failed to load data cache from backend');
  }
}
