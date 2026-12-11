/**
 * Starter source library and media register.
 * Every source URL here was checked to resolve (Wikipedia via the MediaWiki API, Commons via its API) in December 2026.
 * Encyclopedic sources are a starting point; reviewers should add scholarly and archival citations over time.
 */
type SourceSeed = { title: string; url?: string; author?: string; institution?: string; sourceType: 'book' | 'journal' | 'archive' | 'museum' | 'government' | 'encyclopedia' | 'news' | 'video' | 'interview' | 'website' | 'manuscript'; year?: string; notes?: string };

const wp = (title: string, path: string, notes?: string): SourceSeed => ({
  title: `${title} — Wikipedia`, url: `https://en.wikipedia.org/wiki/${path}`, institution: 'Wikipedia (Wikimedia Foundation)', sourceType: 'encyclopedia',
  notes: notes ?? 'Encyclopedic secondary source. Use its cited references to find primary/scholarly sources.',
});

export const SOURCES: Record<string, SourceSeed> = {
  mithila: wp('Mithila (region)', 'Mithila_(region)'),
  videha: wp('Videha', 'Videha'),
  janaka: wp('Janaka', 'Janaka'),
  yajnavalkya: wp('Yajnavalkya', 'Yajnavalkya'),
  brihadaranyaka: wp('Brihadaranyaka Upanishad', 'Brihadaranyaka_Upanishad'),
  shatapatha: wp('Shatapatha Brahmana', 'Shatapatha_Brahmana'),
  vajji: wp('Vajjika League', 'Vajjika_League'),
  anga: wp('Anga', 'Anga'),
  karnats: wp('Karnats of Mithila', 'Karnats_of_Mithila'),
  oiniwar: wp('Oiniwar dynasty', 'Oiniwar_dynasty'),
  rajDarbhanga: wp('Raj Darbhanga', 'Raj_Darbhanga'),
  vidyapati: wp('Vidyapati', 'Vidyapati'),
  jyotirishwar: wp('Jyotirishwar Thakur', 'Jyotirishwar_Thakur'),
  varnaRatnakara: wp('Varna Ratnakara', 'Varna_Ratnakara'),
  kirtilata: wp('Kirtilata', 'Kirtilata'),
  gangesha: wp('Gaṅgeśa', 'Ga%E1%B9%85ge%C5%9Ba'),
  vachaspati: wp('Vachaspati Misra', 'Vachaspati_Misra'),
  mandana: wp('Maṇḍana Miśra', 'Ma%E1%B9%87%E1%B8%8Dana_Mi%C5%9Bra'),
  udayana: wp('Udayana', 'Udayana'),
  ayachi: wp('Ayachi Mishra', 'Ayachi_Mishra'),
  panjis: wp('Panjis', 'Panjis'),
  vikramashila: wp('Vikramashila', 'Vikramashila'),
  maithili: wp('Maithili language', 'Maithili_language'),
  angika: wp('Angika', 'Angika'),
  bajjika: wp('Bajjika', 'Bajjika'),
  tirhuta: wp('Tirhuta script', 'Tirhuta_script'),
  unicodeTirhuta: { title: 'Tirhuta — Unicode code chart (U+11480–U+114DF)', url: 'https://www.unicode.org/charts/PDF/U11480.pdf', institution: 'The Unicode Consortium', sourceType: 'website', notes: 'Primary technical source for the encoded Tirhuta character repertoire.' },
  eighthSchedule: wp('Ninety-second Amendment of the Constitution of India', 'Ninety-second_Amendment_of_the_Constitution_of_India', 'Records the 2003 amendment that added Maithili to the Eighth Schedule.'),
  madhubaniArt: wp('Madhubani art', 'Madhubani_art'),
  jagdamba: wp('Jagdamba Devi', 'Jagdamba_Devi'),
  sitaDevi: wp('Sita Devi (painter)', 'Sita_Devi_(painter)'),
  mahasundari: wp('Mahasundari Devi', 'Mahasundari_Devi'),
  bauaDevi: wp('Baua Devi', 'Baua_Devi'),
  dulari: wp('Dulari Devi', 'Dulari_Devi'),
  jitwarpur: wp('Jitwarpur', 'Jitwarpur'),
  sikki: wp('Sikki grass craft', 'Sikki_grass_craft'),
  manjusha: wp('Manjusha Art', 'Manjusha_Art'),
  janakiMandir: wp('Janaki Mandir', 'Janaki_Mandir'),
  sitamarhi: wp('Sitamarhi', 'Sitamarhi'),
  janakpur: wp('Janakpur', 'Janakpur'),
  darbhanga: wp('Darbhanga', 'Darbhanga'),
  madhubani: wp('Madhubani', 'Madhubani'),
  bhagalpur: wp('Bhagalpur', 'Bhagalpur'),
  kosi: wp('Kosi River', 'Kosi_River'),
  kamala: wp('Kamala River', 'Kamala_River'),
  bagmati: wp('Bagmati River', 'Bagmati_River'),
  chhath: wp('Chhath', 'Chhath'),
  samaChakeva: wp('Sama Chakeva', 'Sama_Chakeva'),
  jurSital: wp('Jur Sital', 'Jur_Sital'),
  madhushravani: wp('Madhushravani', 'Madhushravani'),
  chaurchan: wp('Chaurchan', 'Chaurchan'),
  sharadPurnima: wp('Sharad Purnima', 'Sharad_Purnima', 'Covers the full-moon night observed in Mithila as Kojagara.'),
  upanayana: wp('Upanayana', 'Upanayana'),
  annaprashana: wp('Annaprashana', 'Annaprashana'),
  mundan: wp('Head shaving in Hinduism (Chudakarana / Mundan)', 'Head_shaving_in_Hinduism'),
  antyesti: wp('Antyesti', 'Antyesti'),
  shraddha: wp('Shraddha', 'Shraddha'),
  makhana: wp('Mithila Makhana', 'Mithila_Makhana'),
  makhanaGI: { title: 'GI Tag for Mithila Makhana (22 Aug 2022)', url: 'https://www.drishtiias.com/daily-updates/daily-news-analysis/gi-tag-for-mithila-makhana', institution: 'Drishti IAS', sourceType: 'news', year: '2022', notes: 'Summarises the GI registration and the "Paan, Machh, Makhan" identity trio.' },
  lnmu: wp('Lalit Narayan Mithila University', 'Lalit_Narayan_Mithila_University'),
  ksdsu: wp('Kameshwar Singh Darbhanga Sanskrit University', 'Kameshwar_Singh_Darbhanga_Sanskrit_University'),
  shardaSinha: wp('Sharda Sinha', 'Sharda_Sinha'),
  maithiliThakur: wp('Maithili Thakur', 'Maithili_Thakur'),
  maithiliThakurMLA: { title: 'Bihar Election Results 2025: Maithili Thakur becomes Bihar’s youngest MLA', url: 'https://www.businesstoday.in/elections/story/bihar-election-results-2025-maithili-thakur-wins-hearts-to-becoming-bihars-youngest-mla-502257-2025-11-14', institution: 'Business Today', sourceType: 'news', year: '2025' },
  ytShardaSinha: { title: 'Sharda Sinha Official (YouTube channel)', url: 'https://www.youtube.com/c/shardasinhaofficial/videos', institution: 'YouTube', sourceType: 'video' },
  ytMaithiliThakur: { title: 'Maithili Thakur (YouTube channel)', url: 'https://www.youtube.com/@maithilithakur', institution: 'YouTube', sourceType: 'video' },
};

type MediaSeed = {
  kind: 'image' | 'video_embed'; title: string; file?: string; embedId?: string; creator: string; license: string; licenseUrl?: string;
  permission: 'open_license' | 'public_domain' | 'embed_only'; altText?: string; caption?: string; category: string;
};

const LICENSE_URLS: Record<string, string> = {
  'CC BY 2.0': 'https://creativecommons.org/licenses/by/2.0/',
  'CC BY 4.0': 'https://creativecommons.org/licenses/by/4.0/',
  'CC BY-SA 3.0': 'https://creativecommons.org/licenses/by-sa/3.0/',
  'CC BY-SA 4.0': 'https://creativecommons.org/licenses/by-sa/4.0/',
  CC0: 'https://creativecommons.org/publicdomain/zero/1.0/',
};

const img = (file: string, creator: string, license: string, altText: string, caption: string, category: string): MediaSeed => ({
  kind: 'image', title: file.replace(/\.(jpe?g|png)$/i, ''), file, creator, license, licenseUrl: LICENSE_URLS[license],
  permission: license === 'CC0' || license.startsWith('Public') || license.startsWith('GODL') ? 'public_domain' : 'open_license', altText, caption, category,
});
const yt = (embedId: string, title: string, creator: string, caption: string): MediaSeed => ({
  kind: 'video_embed', title, embedId, creator, license: 'Standard YouTube licence (embed only)', permission: 'embed_only', caption, category: 'music',
});

export const MEDIA: Record<string, MediaSeed> = {
  // Madhubani / Mithila painting
  mbShop: img('Framed Madhubani art in a shop.jpg', 'Deepanjali Kakati', 'CC BY 2.0', 'Framed Madhubani paintings with dense black line work and bright fills displayed in a shop', 'Framed Mithila paintings for sale.', 'art'),
  mbMahavidya: img('Madhubani Mahavidyas.jpg', 'Toyin Adepoju', 'CC BY-SA 3.0', 'Madhubani painting depicting the Mahavidya goddesses in vertical panels', 'Painting of the ten Mahavidya goddesses in the Mithila style.', 'art'),
  mbPainting: img('Madhubani painting.jpg', 'Mohitkiran', 'CC BY-SA 3.0', 'Madhubani painting with figures and floral borders on paper', 'Mithila painting on paper.', 'art'),
  mbRailway: img('Madhubani paintings (Madhubani Railway Station).jpg', 'Sntshkumar750', 'CC BY-SA 4.0', 'Station wall covered with large Madhubani murals', 'Murals at Madhubani railway station.', 'today'),
  mbTrain: img('Indian train decorated with Madhubani painting.jpg', 'Karan', 'CC BY-SA 4.0', 'Train coach exterior painted with Madhubani motifs of fish and flowers', 'A passenger train livery decorated with Mithila painting.', 'today'),
  mbArtist: img('Dilli Haat Madhubani Mithila Painting Artist.jpg', 'Pallav.journo', 'CC BY-SA 4.0', 'Artist seated at a stall painting fine Mithila line work', 'A Mithila painter at work at Dilli Haat, New Delhi.', 'art'),
  mbStamp: img('Stamp of India - 2000 - Colnect 307681 - Madhubani Mithila Paintings - se tenant pair.jpeg', 'India Post', 'GODL-India', 'Pair of Indian postage stamps from 2000 reproducing Mithila paintings', 'India Post stamps on Madhubani–Mithila painting, 2000.', 'art'),
  mbRgsv: img('Madhubani paintings or Milithila Painting -IMG 0028.jpg', 'Raj Gopal Singh Verma', 'CC BY 2.0', 'Several Madhubani paintings with fish and figures in red, yellow and black', 'Mithila paintings on display.', 'art'),
  mbAppreciating: img('Appreciating Madhubani Painting.jpg', 'Ramesh Lalwani', 'CC BY 2.0', 'Visitor looking closely at a large Madhubani painting', 'A visitor studies a Mithila painting.', 'art'),
  // Chhath
  chhathKoshi: img('Chhath Puja Koshi Bihar India.jpg', 'Srvkumar09', 'CC BY-SA 4.0', 'Devotees standing in a river at dusk with offerings during Chhath', 'Chhath worshippers in the water, Kosi region, Bihar.', 'festival'),
  chhathSandhya: img('Chhath Puja Sandya Aragh-005.jpg', 'Ramesh Lalwani', 'CC BY 2.0', 'Women in saris holding bamboo winnowing trays of offerings at a riverbank at sunset', 'Sandhya arghya — the evening offering to the setting sun.', 'festival'),
  chhathSandhya2: img('Chhath Puja Sandya Aragh-002.jpg', 'Ramesh Lalwani', 'CC BY 2.0', 'Crowd of devotees on a ghat at sunset during Chhath', 'Evening at the ghat during Chhath.', 'festival'),
  chhathMalangwa: img('Chhath Puja Malangwa Bhelhi 1.jpg', 'Pustam.EGR', 'CC BY-SA 4.0', 'Chhath worshippers gathered around a pond in Malangwa, Nepal', 'Chhath in Malangwa, Sarlahi district, Nepal.', 'festival'),
  chhathPrep: img('Chhath puja preparation, bihar.jpg', 'Harshajee5', 'CC BY-SA 4.0', 'Bamboo baskets and fruit laid out in preparation for Chhath', 'Preparing offerings for Chhath.', 'festival'),
  chhathPokhair: img('Chhath Puja, Chaudhary Pokhair.jpg', 'Sntshkumar750', 'CC BY-SA 4.0', 'Village pond ghat decorated for Chhath', 'A pond ghat readied for Chhath.', 'festival'),
  // Places & architecture
  janakiMandir: img('Janaki Mandir of Janakpur, Nepal.jpg', 'Nirmal Dulal', 'CC BY-SA 3.0', 'White marble facade of Janaki Mandir with domes and arched windows', 'Janaki Mandir, Janakpur.', 'architecture'),
  janakiNight: img('Janaki Mandir night view, Janakpur 20211009.jpg', 'Tulsi Bhagat', 'CC BY-SA 4.0', 'Janaki Mandir illuminated at night', 'Janaki Mandir lit up at night.', 'architecture'),
  rajnagarRuins: img('Ruins of Rajnagar palace Madhubani district.jpg', 'Jitagna', 'CC BY-SA 4.0', 'Ruined palace facade at Rajnagar overgrown with vegetation', 'Ruins of the Rajnagar palace complex, Madhubani district.', 'architecture'),
  rajnagarKali: img('Kali Mandir Rajanagar Madhubani.jpg', 'Jitagna', 'CC BY-SA 4.0', 'White Kali temple within the Rajnagar complex', 'Kali temple, Rajnagar.', 'architecture'),
  darbhangaKila: img('Darbhanga Raj Kila.jpg', 'Ranjeet Kumar', 'CC BY-SA 4.0', 'Red fort wall and gateway of the Darbhanga Raj fort', 'The Darbhanga Raj fort (Raj Kila).', 'architecture'),
  vikramshila: img('Ruins of Vikramshila University (broken pillars).jpg', 'Spotplayerx', 'CC BY-SA 4.0', 'Excavated brick ruins and broken pillars of Vikramshila', 'Ruins of the Vikramashila monastery, Bhagalpur district.', 'history'),
  kamlaRiver: img('Kamla river.jpg', 'Raviranjanravi31', 'CC BY-SA 4.0', 'Wide shallow Kamala river with sandy banks', 'The Kamala river.', 'land'),
  // Language & script
  tirhutaAlphabet: img('An Alphabet of TIRHUTA script.jpg', 'MithilaDesham', 'CC BY-SA 3.0', 'Chart of Tirhuta letters with Devanagari equivalents', 'A Tirhuta alphabet chart.', 'language'),
  tirhutaConsonants: img('Tirhuta consonants.png', 'Jugydmort', 'CC BY-SA 4.0', 'Table of Tirhuta consonant letters', 'Tirhuta consonants.', 'language'),
  tirhutaSimraungarh: img('12th century Stone Inscription from Simroungarh in Tirhuta script.jpg', 'Bharat Shah', 'CC BY-SA 4.0', 'Weathered stone slab carved with lines of early Tirhuta script', 'Stone inscription from Simraungadh in an early form of Tirhuta.', 'language'),
  tirhutaMandar: img('Tirhuta Script at Mandar Hills of Banka District.jpg', 'Maithil hoon', 'CC0', 'Rock surface with carved letters at Mandar hill', 'Inscription at Mandar hill, Banka district (Anga region).', 'language'),
  // Everyday
  makhana: img('Phool Makhana (Roasted Fox Nuts).jpg', 'Sannidhishetty', 'CC BY-SA 4.0', 'Bowl of white puffed fox nuts (makhana)', 'Phool makhana — popped fox nuts.', 'everyday'),
  sikki06: img('Sikki Grass Craft by artisan Nazda Khatun of Bihar 06.jpg', 'Goutam1962', 'CC BY-SA 4.0', 'Coiled golden sikki grass baskets with coloured patterns', 'Sikki grass craft by artisan Nazda Khatun.', 'craft'),
  sikki14: img('Sikki Grass Craft by artisan Nazda Khatun of Bihar 14.jpg', 'Goutam1962', 'CC BY-SA 4.0', 'Small sikki grass figurines and lidded boxes', 'Sikki objects by Nazda Khatun.', 'craft'),
  lakshmeshwar: img('Maharaja Lakshmeshwar Singh statue - Kolkata.JPG', 'Mahesh Rao', 'Public domain', 'Statue of Maharaja Lakshmeshwar Singh of Darbhanga', 'Statue of Maharaja Lakshmeshwar Singh, Kolkata.', 'history'),
  // Music (official uploads, embedded with the platform player)
  ytSuroojdev: yt('fOVGz9WFymU', 'Suroojdev ke Arghiya — Sharda Sinha', 'Sharda Sinha (T-Series)', 'Chhath geet by Sharda Sinha, embedded from the label’s official upload.'),
  ytShardaChhath: yt('B4WSHkT6moc', 'Chhath Pooja Special — Sharda Sinha', 'Sharda Sinha Official', 'Chhath songs by Sharda Sinha, official channel.'),
  ytSupawo: yt('Y--BclhdHJk', 'Supawo Naa Mile Maai — Sharda Sinha', 'Sharda Sinha', 'A Chhath song about the winnowing tray (supa) offered to the sun.'),
  ytUgna: yt('v5Y-06jzgX4', 'Ugna Re Mora — Vidyapati geet, sung by Maithili Thakur', 'Maithili Thakur', 'A Nachari (song to Shiva) in the Vidyapati tradition.'),
  ytSakhiHe: yt('EAnnFThm6CY', 'Sakhi He Hamar Dukhak Nahi Or — Vidyapati, voice Rajni Pallavi', 'Rajni Pallavi', 'A Vidyapati lyric of separation (viraha).'),
  ytKunjBhawan: yt('sVo5VJIkCEQ', 'Kunj Bhawan — Vidyapati geet, sung by Devi', 'Devi (T-Series Bhakti Sagar)', 'A popular Vidyapati song.'),
  ytPiyaMora: yt('aFNJFyU1evk', 'Piya Mora Balak Ham Taruni Ge — Rashmi Yogini', 'Rashmi Yogini', 'A traditional Vidyapati lyric.'),
  ytSamaMaai: yt('WYZz0LBISec', 'Ge Maai Kaune Bhaiyya Ropal — Sama geet', 'Maithili Thakur, Rishav Thakur, Ayachi Thakur', 'Sama-Chakeva song.'),
  ytSamaKhelu: yt('1gSYi9RM3wM', 'Sama Khelu He Bahina — Sama geet', 'Maithili Thakur and family', 'Sama-Chakeva song inviting sisters to play Sama.'),
  ytParichhan: yt('VFyOl5hrZwU', 'Parichhan geet — traditional Maithili wedding song', 'Mithilanchal (YouTube channel)', 'A song sung while welcoming the groom (parichhan).'),
};

export const commonsUrl = (file: string, width = 1600) => `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(file.replace(/ /g, '_'))}?width=${width}`;
export const commonsPage = (file: string) => `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(file.replace(/ /g, '_'))}`;
