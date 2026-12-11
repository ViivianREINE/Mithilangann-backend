import type { SeedEntry } from './types.js';

/** Art & Architecture, Music & Oral Traditions, Everyday Mithila, Mithila Today */
export const ENTRIES_C: SeedEntry[] = [
  /* ----------------------------- ART & ARCHITECTURE ----------------------------- */
  {
    slug: 'madhubani-painting', section: 'art', kind: 'art_form', nature: 'ethnographic', featured: true, sortOrder: 1, regions: ['Madhubani', 'Darbhanga', 'Janakpur (Nepal)'],
    en: {
      title: 'Mithila painting (Madhubani)',
      summary: 'A tradition of painting by women of Mithila, once on courtyard walls and wedding chambers, now on paper, cloth and canvas worldwide.',
      body: 'For generations, women in Mithila painted the walls and floors of their homes for weddings, upanayan and festivals. They used natural pigments: lamp-black, turmeric, flower and leaf dyes, rice paste. They drew with twigs, fingers and cotton-tipped bamboo.\n\nIn **1934**, after the Bihar earthquake, the colonial officer W. G. Archer saw and photographed these paintings. In the **1960s**, during a severe drought, the All India Handicrafts Board, through the artist **Bhaskar Kulkarni**, encouraged women to paint on paper for sale. This gave the tradition a new life and new audiences. **Jagdamba Devi** became the first Mithila painter to receive the Padma Shri, in 1975.\n\n**Styles** are often named:\n\n- **Bharni**: bold outlines filled with bright colour, often deities.\n- **Kachni**: fine line work and hatching, often in one or two colours.\n- **Tantrik**: tantric deities and diagrams.\n- **Godna**: patterns derived from tattoo designs, developed especially by Dalit artists.\n- **Gobar**: a cow-dung wash background.\n\nThe painting is a registered **Geographical Indication** of Bihar. Its recognisable language includes double outlines, filled backgrounds, fish, peacocks, lotus and bamboo. It is now used on trains, station walls and government buildings.',
      significance: 'The most widely known art of Mithila and a source of livelihood for thousands of artists, most of them women.',
      regionalVariation: 'Older accounts tied particular styles to particular castes. Today artists of every background work in every style. Nepal-side painters in Janakpur have their own strong tradition.',
    },
    hi: { title: 'मिथिला चित्रकला (मधुबनी पेंटिंग)' },
    mai: { title: 'मिथिला चित्रकला' },
    sources: ['madhubaniArt', 'jagdamba', 'jitwarpur'], media: [['mbMahavidya', 'cover'], ['mbShop', 'gallery'], ['mbPainting', 'gallery'], ['mbRgsv', 'gallery'], ['mbArtist', 'gallery'], ['mbStamp', 'gallery'], ['mbAppreciating', 'gallery']],
    related: ['kohbar', 'motif-fish', 'motif-lotus-bamboo', 'jagdamba-devi', 'sita-devi', 'baua-devi', 'godna-style', 'earthquake-1934'],
  },
  {
    slug: 'kohbar', section: 'art', kind: 'art_form', nature: 'ethnographic', featured: true, sortOrder: 2,
    en: {
      title: 'Kohbar: the marriage painting',
      summary: 'The central composition of Mithila wedding art: a lotus ringed with bamboo, fish, turtles and birds, painted in the bridal chamber.',
      body: 'The **kohbar** is painted on the wall of the room where the newly-wed couple spend their first nights. Its heart is a **lotus** (*purain*), often read as feminine. Around it grows a stem of **bamboo** (*baans*), associated with the continuity of the lineage. Fish, turtles, parrots, snakes, the sun and moon, and the *naina-jogin* figures (eyes and guardian women) fill the surrounding space.\n\nThe meanings given in museums and books, such as fertility, protection and abundance, are generally shared by painters. Individual artists also give their own interpretations.',
      regionalVariation: 'Kohbar designs differ between families and communities; there is no single "correct" kohbar.',
    },
    hi: { title: 'कोहबर' },
    mai: { title: 'कोहबर' },
    sources: ['madhubaniArt'], media: [['mbPainting', 'cover']], related: ['kohbar-ritual', 'vivah', 'motif-lotus-bamboo', 'madhubani-painting'],
  },
  {
    slug: 'aripan', section: 'art', kind: 'art_form', nature: 'ethnographic', sortOrder: 3,
    en: {
      title: 'Aripan: floor painting',
      summary: 'Designs drawn on the floor and threshold with rice paste for festivals and rituals.',
      body: 'Aripan are made by dipping fingers in *pithar*, a paste of soaked ground rice, and drawing on freshly plastered floors and doorsteps. Each occasion has its own designs: lotus, footprints of Lakshmi, the moon for Chaurchan, the sun, or geometric *yantra*-like shapes. Aripan is erased by use and redrawn for the next ritual.',
      regionalVariation: 'Each household and village has its own repertoire of designs.',
    },
    hi: { title: 'अरिपन' },
    mai: { title: 'अरिपन' },
    sources: ['madhubaniArt'], state: 'in_review', editorialNotes: 'Find a source that documents aripan specifically.', related: ['chaurchan', 'madhubani-painting'],
  },
  {
    slug: 'motif-fish', section: 'art', kind: 'motif', nature: 'folklore', sortOrder: 10,
    attributes: { symbolism: 'Fertility, abundance and good fortune' },
    en: {
      title: 'Fish (machh)',
      summary: 'Perhaps the most common motif in Mithila painting: a sign of fertility and auspiciousness, and of a land of ponds and rivers.',
      body: 'Fish appear singly, in pairs or in shoals in kohbar paintings, wedding gifts and everyday designs. In a region of ponds and floodplains, fish are both an essential food and a ritual offering. They are sent to the bride’s family and painted as blessings of plenty.',
    },
    hi: { title: 'मछली' },
    mai: { title: 'माछ' },
    sources: ['madhubaniArt', 'makhanaGI'], media: [['mbTrain', 'cover']], related: ['fish-in-mithila', 'kohbar'],
  },
  {
    slug: 'motif-lotus-bamboo', section: 'art', kind: 'motif', nature: 'folklore', sortOrder: 11,
    attributes: { symbolism: 'Lotus: the feminine and purity. Bamboo: lineage and the masculine.' },
    en: {
      title: 'Lotus and bamboo (purain aar baans)',
      summary: 'The pairing at the heart of the kohbar, often read as feminine and masculine principles joined in marriage.',
      body: 'In the kohbar the **lotus** (*purain*) stands at the centre, and the **bamboo** rises beside it with many shoots. Bamboo, which spreads quickly, signals the growth of the family line.',
    },
    hi: { title: 'कमल और बाँस' },
    sources: ['madhubaniArt'], related: ['kohbar'],
  },
  {
    slug: 'motif-peacock-parrot', section: 'art', kind: 'motif', nature: 'folklore', sortOrder: 12,
    attributes: { symbolism: 'Love, romance and messengers between lovers' },
    en: {
      title: 'Peacock and parrot',
      summary: 'Birds of love and courtship, common in wedding paintings and love songs.',
      body: 'Peacocks and parrots appear in pairs, often facing each other across a tree of life. In Maithili songs the parrot carries messages between separated lovers.',
    },
    hi: { title: 'मोर और तोता' },
    sources: ['madhubaniArt'], media: [['mbShop', 'cover']], related: ['kohbar'],
  },
  {
    slug: 'godna-style', section: 'art', kind: 'art_form', nature: 'ethnographic', sortOrder: 4,
    en: {
      title: 'Godna painting',
      summary: 'A style rooted in tattoo patterns, developed especially by Dalit women artists of Jitwarpur.',
      body: 'Godna (tattoo) painting uses rows of repeated motifs, concentric bands and figures built from small marks, echoing the designs once tattooed on skin. Painters from the Dalit community, notably in **Jitwarpur**, developed it into a distinct style. **Chano Devi** and others made it known.',
    },
    hi: { title: 'गोदना चित्रकला' },
    sources: ['madhubaniArt', 'jitwarpur'], related: ['madhubani-painting', 'jitwarpur'],
  },
  {
    slug: 'jagdamba-devi', section: 'art', kind: 'artist', nature: 'historical', sortOrder: 20,
    attributes: { born: 1901, died: 1984, honours: ['Padma Shri (1975)'] },
    en: {
      title: 'Jagdamba Devi',
      summary: 'The first Mithila painter to receive the Padma Shri, in 1975.',
      body: 'Jagdamba Devi of **Jitwarpur** was among the women who began painting on paper in the 1960s. Her national honour in 1975 marked the official recognition of Mithila painting as a fine art.',
    },
    hi: { title: 'जगदंबा देवी' },
    sources: ['jagdamba'], related: ['madhubani-painting', 'jitwarpur'],
  },
  {
    slug: 'sita-devi', section: 'art', kind: 'artist', nature: 'historical', sortOrder: 21,
    attributes: { honours: ['Padma Shri (1981)'] },
    en: {
      title: 'Sita Devi',
      summary: 'A Jitwarpur painter whose work took Mithila painting to international exhibitions; Padma Shri 1981.',
      body: 'Sita Devi painted in the bold *bharni* style. She exhibited widely in India and abroad and used her recognition to campaign for roads, schools and electricity for her village.',
    },
    hi: { title: 'सीता देवी' },
    sources: ['sitaDevi'], related: ['madhubani-painting', 'jitwarpur'],
  },
  {
    slug: 'mahasundari-devi', section: 'art', kind: 'artist', nature: 'historical', sortOrder: 22,
    attributes: { honours: ['Padma Shri (2011)'] },
    en: {
      title: 'Mahasundari Devi',
      summary: 'A Ranti-based painter and craftswoman who trained generations of artists; Padma Shri 2011.',
      body: 'Mahasundari Devi of **Ranti** in Madhubani district worked in painting, papier-mâché and sikki grass. She founded an artists’ cooperative and taught many women of her area.',
    },
    hi: { title: 'महासुंदरी देवी' },
    sources: ['mahasundari'], related: ['madhubani-painting', 'sikki-craft'],
  },
  {
    slug: 'baua-devi', section: 'art', kind: 'artist', nature: 'contemporary', sortOrder: 23,
    attributes: { honours: ['Padma Shri (2017)'] },
    en: {
      title: 'Baua Devi',
      summary: 'A Jitwarpur artist known for her nagas (serpents) and large mythological works; Padma Shri 2017.',
      body: 'Baua Devi began painting as a young girl in Jitwarpur and became one of the best-known Mithila painters. Her work has been exhibited internationally, including in Paris and Japan.',
    },
    hi: { title: 'बउआ देवी' },
    sources: ['bauaDevi'], related: ['madhubani-painting', 'jitwarpur'],
  },
  {
    slug: 'dulari-devi', section: 'art', kind: 'artist', nature: 'contemporary', sortOrder: 24,
    attributes: { honours: ['Padma Shri (2021)'] },
    en: {
      title: 'Dulari Devi',
      summary: 'A painter from the Mallah fishing community who rose from domestic work to national recognition; Padma Shri 2021.',
      body: 'Dulari Devi learned Mithila painting while working in the home of an artist, under the guidance of **Karpuri Devi** and **Mahasundari Devi**. Her paintings depict the daily life of her community, including fishing and farming.\n\nIn 2025, India’s finance minister wore a sari with Madhubani art by Dulari Devi while presenting the Union Budget.',
    },
    hi: { title: 'दुलारी देवी' },
    sources: ['dulari'], related: ['madhubani-painting', 'mahasundari-devi'],
  },
  {
    slug: 'manjusha-art', section: 'art', kind: 'art_form', nature: 'ethnographic', featured: true, sortOrder: 5, regions: ['Anga (Bhagalpur–Munger)'],
    en: {
      title: 'Manjusha art of Anga',
      summary: 'The painted narrative art of Bhagalpur, made for the festival of Bishahari, telling the story of Bihula.',
      body: 'Manjusha art takes its name from the *manjusha*, temple-shaped boxes of jute, bamboo and paper painted for Bishahari Puja. The paintings tell the story of **Bihula and Bala Lakhendra** in panels framed by borders of snakes and geometric bands.\n\nThe palette is traditionally limited to **pink, green and yellow**, with strong outlines. It is one of the few Indian folk arts that presents a single sequential story.',
      significance: 'The visual art of the Anga region, related to but distinct from Mithila painting.',
    },
    hi: { title: 'मंजूषा कला' },
    sources: ['manjusha'], related: ['bishahari-puja', 'bhagalpur', 'angika-language'],
  },
  {
    slug: 'sikki-craft', section: 'art', kind: 'craft', nature: 'ethnographic', sortOrder: 6,
    en: {
      title: 'Sikki grass craft',
      summary: 'Golden grass coiled into boxes, baskets and figures, once part of every bride’s trousseau.',
      body: '**Sikki** is a wetland grass that dries to a golden colour. Women of Mithila dye it and coil it around a core of *munj* grass to make lidded boxes (*pauti*, *mauni*), baskets, toys and figures of gods and animals.\n\nSikki objects were traditionally given to a daughter at her wedding. Today they are also made for the craft market, and the craft has received national recognition.',
    },
    hi: { title: 'सिक्की कला' },
    mai: { title: 'सिक्की' },
    sources: ['sikki'], media: [['sikki06', 'cover'], ['sikki14', 'gallery']], related: ['vivah', 'mahasundari-devi'],
  },
  {
    slug: 'janaki-mandir', section: 'art', kind: 'architecture', nature: 'historical', featured: true, sortOrder: 30, lat: 26.7307, lng: 85.9254, regions: ['Janakpur (Nepal)'],
    dateLabel: 'Completed 1910', startYear: 1910,
    en: {
      title: 'Janaki Mandir, Janakpur',
      summary: 'A white marble temple to Sita, built in the early 20th century and the defining landmark of Janakpur.',
      body: 'The Janaki Mandir was built by **Queen Vrisha Bhanu of Tikamgarh** and completed in **1910**. It is often called the *Nau Lakha Mandir* after the nine lakh rupees it is said to have cost.\n\nIts architecture combines Hindu and Mughal-influenced Rajput forms: domes, turrets, arcaded galleries and coloured glass. It stands on the spot where, in tradition, an image of Sita was found.',
    },
    hi: { title: 'जानकी मंदिर' },
    mai: { title: 'जानकी मन्दिर' },
    sources: ['janakiMandir'], media: [['janakiMandir', 'cover'], ['janakiNight', 'gallery']], related: ['janakpur', 'vivah-panchami', 'sita-and-mithila'],
  },
  {
    slug: 'rajnagar-palace', section: 'art', kind: 'architecture', nature: 'historical', sortOrder: 31, lat: 26.3986, lng: 86.1466, regions: ['Madhubani'],
    dateLabel: 'Late 19th – early 20th century; damaged 1934', startYear: 1884,
    en: {
      title: 'Rajnagar palace complex',
      summary: 'A grand Darbhanga Raj palace and temple complex in Madhubani district, ruined by the 1934 earthquake.',
      body: 'Rajnagar was developed by the Darbhanga Raj as a second seat, with a palace, a secretariat, and temples to Kali, Durga and Shiva. The 1934 earthquake wrecked the palace.\n\nThe ruins, with their elephant-decorated gateways and marble and stucco work, remain among the most striking architectural sites in Mithila.',
    },
    hi: { title: 'राजनगर महल' },
    sources: ['rajDarbhanga'], media: [['rajnagarRuins', 'cover'], ['rajnagarKali', 'gallery']], related: ['raj-darbhanga', 'earthquake-1934', 'rajnagar'],
  },
  {
    slug: 'darbhanga-raj-fort', section: 'art', kind: 'architecture', nature: 'historical', sortOrder: 32, lat: 26.157, lng: 85.894, regions: ['Darbhanga'],
    en: {
      title: 'Darbhanga Raj fort',
      summary: 'The red-walled fort of the Darbhanga Raj, enclosing palaces and temples in the city of Darbhanga.',
      body: 'The fort walls, of red brick, enclose the Ram Bagh area of Darbhanga. Construction began in the 1930s and was left unfinished at Independence. Inside and around it stand palaces, temples and the shrine complex of the Darbhanga rulers.',
      regionalVariation: 'Details of the construction history need checking against archival sources.',
    },
    hi: { title: 'दरभंगा राज किला' },
    sources: ['rajDarbhanga', 'darbhanga'], media: [['darbhangaKila', 'cover']], related: ['raj-darbhanga', 'darbhanga'],
  },
  {
    slug: 'mithila-village-house', section: 'art', kind: 'architecture', nature: 'ethnographic', featured: true, sortOrder: 33,
    en: {
      title: 'The Mithila house and its angan',
      summary: 'Rooms around an inner courtyard: the plan of a traditional Mithila home, where the kohbar, kitchen and family shrine each have their place.',
      body: 'A traditional Mithila house is built around an **angan** (courtyard), with rooms facing inward. Walls were of mud and bamboo, with thatched or tiled roofs, and were replastered with mud and cow dung before festivals.\n\nThe courtyard holds the **tulsi** plant, and the ground is painted with aripan for rituals. The **gosaun ghar**, the room of the family deity, and the **kohbar ghar** have special status. A raised verandah (*dalan*) faces the outside world, where men receive guests.\n\nOutside are ponds, bamboo groves and mango orchards.',
      regionalVariation: 'Plans vary with wealth, caste and region. Concrete houses have replaced most mud houses, but the angan often survives.',
    },
    hi: { title: 'मिथिला का घर और आँगन' },
    mai: { title: 'घर आ अँगना' },
    sources: ['madhubaniArt', 'mithila'], state: 'in_review', editorialNotes: 'Needs a vernacular-architecture source.', related: ['kohbar-ritual', 'aripan'],
  },

  /* ----------------------------- MUSIC & ORAL TRADITIONS ----------------------------- */
  {
    slug: 'vidyapati', section: 'music', kind: 'musician', nature: 'historical', featured: true, sortOrder: 1,
    dateLabel: 'c. 1352–1448 CE (traditional)', startYear: 1352, endYear: 1448,
    attributes: { role: 'Poet, songwriter', languages: ['Maithili', 'Sanskrit', 'Avahattha'] },
    en: {
      title: 'Vidyapati',
      subtitle: 'Maithil Kokil, the cuckoo of Mithila',
      summary: 'The great poet of Mithila, whose Maithili songs of love and devotion are still sung at weddings and festivals six centuries later.',
      body: 'Vidyapati Thakur, born in **Bisfi** in Madhubani district, served the Oiniwar kings and wrote in Sanskrit, Avahattha and Maithili. His Maithili **padavali** (songs) of the love of Radha and Krishna influenced Bengali, Assamese and Odia devotional poetry. In Bengal he was imitated so widely that a whole literary idiom, *Brajabuli*, grew from his style.\n\nIn Mithila he is loved above all for his songs to **Shiva** and **Gauri**: the **Nachari** and **Maheshvani**. A legend says Shiva himself came to serve Vidyapati as a servant named **Ugna**. When the poet revealed the secret, Ugna vanished. The song *Ugna re mora katay gela* is sung in his grief.\n\nHis songs are still the backbone of Maithili music. Weddings, upanayan and festivals each have Vidyapati songs.',
      significance: 'Vidyapati is the central figure of Maithili literature and the most beloved name in Mithila’s cultural memory.',
      regionalVariation: 'His exact dates are uncertain. The Ugna story is legend and devotion, not documented biography.',
    },
    hi: { title: 'विद्यापति' },
    mai: { title: 'विद्यापति' },
    sources: ['vidyapati', 'oiniwar'], media: [['ytUgna', 'video'], ['ytSakhiHe', 'video'], ['ytKunjBhawan', 'video'], ['ytPiyaMora', 'video']],
    related: ['nachari', 'oiniwar-dynasty', 'kirtilata'],
  },
  {
    slug: 'sharda-sinha', section: 'music', kind: 'musician', nature: 'contemporary', featured: true, sortOrder: 2,
    dateLabel: '1952–2024', startYear: 1952, endYear: 2024,
    attributes: { role: 'Folk singer', languages: ['Maithili', 'Bhojpuri', 'Magahi', 'Hindi'], honours: ['Padma Shri (1991)', 'Padma Bhushan (2018)', 'Padma Vibhushan (2025, posthumous)'] },
    en: {
      title: 'Sharda Sinha',
      subtitle: 'The voice of Chhath',
      summary: 'Folk singer from Mithila whose Chhath and wedding songs became the soundtrack of Bihar’s festivals.',
      body: 'Sharda Sinha was born in **Supaul** district in Mithila and sang in Maithili, Bhojpuri and Magahi. Her recordings of **Chhath geet**, among them *Kaanch hi baans ke bahangiya* and *Ho Deenanath*, are played on every ghat during the festival. Her wedding and *vivah* songs are equally loved.\n\nShe also sang for Hindi films. She received the Padma Shri, the Padma Bhushan and, after her death in **November 2024**, during the days of Chhath, the Padma Vibhushan.',
      significance: 'For many people of Mithila and Bihar, her voice is the sound of home.',
    },
    hi: { title: 'शारदा सिन्हा' },
    sources: ['shardaSinha', 'ytShardaSinha'], media: [['ytSuroojdev', 'video'], ['ytShardaChhath', 'video'], ['ytSupawo', 'video']], related: ['chhath-puja', 'chhath-geet'],
  },
  {
    slug: 'maithili-thakur', section: 'music', kind: 'musician', nature: 'contemporary', sortOrder: 3,
    dateLabel: 'Born 2000', startYear: 2000,
    attributes: { role: 'Classical and folk singer', languages: ['Maithili', 'Hindi', 'Bhojpuri'] },
    en: {
      title: 'Maithili Thakur',
      summary: 'A young singer from Madhubani who brought Maithili folk songs to millions online, and in 2025 became Bihar’s youngest MLA.',
      body: 'Maithili Thakur was born in **Uren** village, Madhubani district, and trained in Hindustani classical and folk music with her father. With her brothers **Rishav** and **Ayachi**, she built a very large online audience singing Vidyapati songs, Sama geet, wedding songs and devotional music.\n\nIn **November 2025** she was elected to the Bihar Legislative Assembly from **Alinagar** (Darbhanga district), becoming the state’s youngest MLA.',
    },
    hi: { title: 'मैथिली ठाकुर' },
    sources: ['maithiliThakur', 'maithiliThakurMLA', 'ytMaithiliThakur'], media: [['ytUgna', 'video'], ['ytSamaMaai', 'video'], ['ytSamaKhelu', 'video']], related: ['sama-geet', 'vidyapati'],
  },
  {
    slug: 'chhath-geet', section: 'music', kind: 'song_genre', nature: 'oral_tradition', featured: true, sortOrder: 10,
    attributes: { occasion: 'Chhath Puja', singers: 'Women devotees; recorded by Sharda Sinha and many others' },
    en: {
      title: 'Chhath geet',
      summary: 'Songs addressed to the Sun and Chhathi Maiya, sung while cooking prasad, carrying the daura and waiting in the water.',
      body: 'Chhath songs are prayers and stories. They describe carrying the bamboo **bahangi** (carrying pole), offering the **soop**, and the devotee waiting for the sun. They ask for children, health and the safe return of family members.\n\nMany are traditional and anonymous. Sharda Sinha’s versions have become the most familiar.',
    },
    hi: { title: 'छठ गीत' },
    sources: ['chhath', 'shardaSinha', 'ytShardaSinha'], media: [['ytSupawo', 'video'], ['ytSuroojdev', 'video']], related: ['chhath-puja', 'sharda-sinha'],
  },
  {
    slug: 'sama-geet', section: 'music', kind: 'song_genre', nature: 'oral_tradition', sortOrder: 11,
    attributes: { occasion: 'Sama-Chakeva', singers: 'Girls and women' },
    en: {
      title: 'Sama geet',
      summary: 'Songs of Sama-Chakeva: of sisters and brothers, of birds and fields, and of mocking Chugla.',
      body: 'Sung in the fields at night during Sama-Chakeva, these songs call on brothers, praise the bird-sister Sama and curse the slanderer Chugla. They are passed between generations of girls.',
    },
    hi: { title: 'सामा गीत' },
    sources: ['samaChakeva', 'ytMaithiliThakur'], media: [['ytSamaKhelu', 'video'], ['ytSamaMaai', 'video']], related: ['sama-chakeva'],
  },
  {
    slug: 'nachari', section: 'music', kind: 'song_genre', nature: 'oral_tradition', sortOrder: 12,
    attributes: { occasion: 'Worship of Shiva, Shravan month, weddings', associatedWith: 'Vidyapati' },
    en: {
      title: 'Nachari and Maheshvani',
      summary: 'Songs to Shiva in the Vidyapati tradition: Nachari in praise of Shiva, Maheshvani often voicing Gauri’s family teasing the strange bridegroom.',
      body: 'In **Nachari**, the singer addresses Shiva as a devotee and asks for his grace. **Maheshvani** songs often take the point of view of Gauri’s mother and the women of her home, mocking the ash-smeared, snake-wearing ascetic who has come to marry their daughter. It is a mirror of the teasing at Mithila weddings.',
      regionalVariation: 'Definitions of the two genres overlap and are used differently by different singers.',
    },
    hi: { title: 'नचारी और महेशवाणी' },
    sources: ['vidyapati'], media: [['ytUgna', 'video']], related: ['vidyapati'],
  },
  {
    slug: 'sohar', section: 'music', kind: 'song_genre', nature: 'oral_tradition', sortOrder: 13,
    attributes: { occasion: 'Birth, chhathiyar' },
    en: {
      title: 'Sohar: songs of birth',
      summary: 'Songs sung by women to celebrate a birth, often telling the births of Rama or Krishna.',
      body: 'When a child is born, and again at chhathiyar, women of the neighbourhood gather to sing **sohar**. The songs tell of the birth of Rama in Ayodhya or Krishna in Mathura, of the mother’s pains and joy, and of gifts to the midwife and family.',
    },
    hi: { title: 'सोहर' },
    sources: [], state: 'draft', editorialNotes: 'Needs a documented recording with permission and an ethnomusicology source.', related: ['chhathiyar'],
  },
  {
    slug: 'samdaun', section: 'music', kind: 'song_genre', nature: 'oral_tradition', sortOrder: 14,
    attributes: { occasion: 'The bride’s farewell (bidai)' },
    en: {
      title: 'Samdaun: the farewell song',
      summary: 'The bride’s farewell songs, sung as she leaves her parents’ home, often in the voice of Sita leaving Mithila.',
      body: 'As the bride is carried away, the women of her family sing **samdaun**. The songs grieve the daughter’s departure, recall her childhood in the courtyard and often identify her with **Sita** leaving Janakpur for Ayodhya. They are among the most emotional songs in Maithili.',
    },
    hi: { title: 'समदाउन' },
    sources: [], state: 'draft', editorialNotes: 'Find a licensed recording and a citation.', related: ['vivah'],
  },
  {
    slug: 'parichhan-geet', section: 'music', kind: 'recording', nature: 'oral_tradition', sortOrder: 20,
    attributes: { occasion: 'Wedding: welcoming the groom' },
    en: {
      title: 'Parichhan geet (recording)',
      summary: 'A traditional song sung while the groom is welcomed at the bride’s door.',
      body: 'This recording, published by the Mithilanchal channel, documents a *parichhan* song as performed today. It is embedded with the platform’s player; rights remain with the publisher.',
    },
    hi: { title: 'परिछन गीत' },
    sources: [], media: [['ytParichhan', 'cover']], state: 'in_review', editorialNotes: 'Cite the uploader as source and confirm performer names.', related: ['vivah'],
  },
  {
    slug: 'oral-history-programme', section: 'music', kind: 'oral_history', nature: 'oral_tradition', sortOrder: 30, state: 'draft',
    en: { title: 'Oral histories (future programme)', summary: 'A placeholder for consented recordings of elders describing rituals in their own words.', body: 'Mithilangan will collect real oral-history recordings from elders in Maithili and Angika, with informed consent, speaker credits and transcripts. No synthetic or imitated voices will be used.' },
    sources: [], editorialNotes: 'Reserved for the postponed Dadi’s Stories feature. Requires a consent process before any recording is published.',
  },

  /* ----------------------------- EVERYDAY MITHILA ----------------------------- */
  {
    slug: 'makhana', section: 'everyday', kind: 'food', nature: 'ethnographic', featured: true, sortOrder: 1,
    attributes: { botanical: 'Euryale ferox', gi: 'Mithila Makhana, GI registered 2022' },
    en: {
      title: 'Makhana',
      summary: 'Fox nut, popped from the seeds of a prickly water lily that grows in Mithila’s ponds. A GI product and a ritual food.',
      body: 'Makhana (*makhān* in Maithili) comes from the seeds of *Euryale ferox*. Farmers, many from the **Mallah** community, dive into ponds to gather the seeds from the muddy bottom. The seeds are then dried, roasted and struck so that they pop into white puffs. The work is hard and skilled.\n\nMakhana is offered in worship, sent as a wedding gift at **Kojagara** and eaten as kheer and snacks. Most of India’s makhana comes from Mithila. In 2022 **Mithila Makhana** received a Geographical Indication tag.',
    },
    hi: { title: 'मखाना' },
    mai: { title: 'मखान' },
    sources: ['makhana', 'makhanaGI'], media: [['makhana', 'cover']], related: ['kojagara', 'paan-machh-makhan', 'fish-in-mithila'],
  },
  {
    slug: 'fish-in-mithila', section: 'everyday', kind: 'food', nature: 'ethnographic', sortOrder: 2,
    en: {
      title: 'Machh: fish in Mithila life',
      summary: 'Fish is food, gift, omen and emblem in Mithila, eaten by many communities including many Brahmin families.',
      body: 'Unlike in much of north India, fish is eaten by many Brahmin families in Mithila. It is considered **auspicious**: fish are sent with wedding gifts, seen as a good omen when setting out on a journey, and painted on walls.\n\nMithila’s ponds (*pokhair*) are central to village life for fish farming, bathing and Chhath.',
      regionalVariation: 'Dietary practice varies by family and community; many households are vegetarian.',
    },
    hi: { title: 'मछली' },
    mai: { title: 'माछ' },
    sources: ['makhanaGI', 'mithila'], related: ['motif-fish', 'paan-machh-makhan'],
  },
  {
    slug: 'thekua', section: 'everyday', kind: 'food', nature: 'ethnographic', sortOrder: 3,
    en: {
      title: 'Thekua',
      summary: 'Wheat-flour, jaggery and ghee cakes, pressed with patterned moulds and fried. The essential prasad of Chhath.',
      body: 'Thekua (also *khajuria*) is made from wheat flour kneaded with jaggery and ghee. It is shaped in carved wooden moulds and deep-fried. For Chhath it is made in strict purity and offered in the soop. It keeps for days, so it travels in the luggage of people returning to cities.',
    },
    hi: { title: 'ठेकुआ' },
    sources: ['chhath'], media: [['chhathPrep', 'cover']], related: ['chhath-puja', 'soop'],
  },
  {
    slug: 'sattu', section: 'everyday', kind: 'food', nature: 'ethnographic', sortOrder: 4,
    en: {
      title: 'Sattu',
      summary: 'Roasted gram flour: a summer staple, eaten ritually at Jur Sital (Satuain).',
      body: 'Sattu is mixed with water, salt and lemon as a cooling drink, kneaded with onion and chilli, or stuffed into breads. On **Satuain**, the eve of the Maithili New Year, sattu is offered and eaten with raw mango.',
    },
    hi: { title: 'सत्तू' },
    sources: ['jurSital'], related: ['jur-sital'],
  },
  {
    slug: 'dahi-chura', section: 'everyday', kind: 'food', nature: 'ethnographic', sortOrder: 5,
    en: {
      title: 'Dahi-chura',
      summary: 'Flattened rice with curd and jaggery. The meal of Makar Sankranti, and an everyday comfort food.',
      body: 'Chura (flattened rice) with thick **dahi** (curd) and jaggery or sugar is eaten on **Makar Sankranti** in January, often with *tilkut* (sesame sweets). It is also served at feasts and to guests.',
    },
    hi: { title: 'दही-चूड़ा' },
    mai: { title: 'दही-चूड़ा' },
    sources: ['mithila'], state: 'in_review', editorialNotes: 'Needs a food-history source.',
  },
  {
    slug: 'paag', section: 'everyday', kind: 'attire', nature: 'ethnographic', featured: true, sortOrder: 10,
    en: {
      title: 'Paag',
      summary: 'The traditional headdress of Mithila, worn by grooms and at ceremonies, and a proud symbol of Maithil identity.',
      body: 'The **paag** is a stiffened, rounded headdress traditionally made from plant pith or paper covered with cloth. It is worn by the groom at weddings and by men at upanayan and formal occasions. Its colour has meaning: red for a groom, for example.\n\nIn recent decades the paag has become a symbol of Maithil identity. It is offered to honoured guests at cultural events and worn by Maithili-speaking politicians and artists.',
      regionalVariation: 'Shapes, colours and who wears the paag vary by community.',
    },
    hi: { title: 'पाग' },
    mai: { title: 'पाग' },
    sources: ['mithila'], state: 'in_review', editorialNotes: 'Needs a dedicated source and an openly licensed photograph.', related: ['paan-machh-makhan', 'vivah'],
  },
  {
    slug: 'soop', section: 'everyday', kind: 'object', nature: 'ethnographic', sortOrder: 20,
    en: {
      title: 'Soop and daura',
      summary: 'The bamboo winnowing tray and basket of Chhath, made by Dom (Mallik) craftspeople.',
      body: 'The **soop** (winnowing fan) and **daura** (deep basket) are woven from split bamboo, mostly by craftspeople of the **Dom** community. At Chhath they carry the offerings to the sun. The festival depends on their work every year.\n\nThe soop is also used daily to winnow grain, and appears in other rituals.',
    },
    hi: { title: 'सूप और दउरा' },
    sources: ['chhath'], media: [['chhathSandhya', 'cover']], related: ['chhath-puja', 'thekua'],
  },
  {
    slug: 'paddy-and-the-seasons', section: 'everyday', kind: 'agriculture', nature: 'ethnographic', sortOrder: 30,
    en: {
      title: 'Paddy and the seasons',
      summary: 'Mithila is a rice land: planting with the monsoon, harvesting in Agahan, and songs for every stage.',
      body: 'Transplanting paddy in the monsoon months is a collective task, traditionally accompanied by songs. The harvest in **Agahan** (November–December) brings new rice (*nava anna*), flattened rice (*chura*) and the season of weddings. Floods from the Kosi and other rivers can destroy a year’s crop, or leave behind fertile silt.',
    },
    hi: { title: 'धान और ऋतुएँ' },
    sources: ['kosi', 'mithila'], state: 'in_review', editorialNotes: 'Agricultural-calendar source needed.', related: ['kosi-river'],
  },

  /* ----------------------------- MITHILA TODAY ----------------------------- */
  {
    slug: 'madhubani-station', section: 'today', kind: 'initiative', nature: 'contemporary', featured: true, sortOrder: 1, lat: 26.353, lng: 86.074, regions: ['Madhubani'],
    en: {
      title: 'Painted railway: Madhubani station and Mithila trains',
      summary: 'Station walls and train coaches covered with Mithila painting by local artists.',
      body: 'Local artists painted the walls of **Madhubani railway station** with large Mithila murals of deities, village life and festivals. Train coaches on several routes have also been decorated with Madhubani designs. For many travellers, this is their first sight of Mithila painting.',
    },
    hi: { title: 'मधुबनी स्टेशन की चित्रकला' },
    sources: ['madhubaniArt'], media: [['mbRailway', 'cover'], ['mbTrain', 'gallery']], related: ['madhubani-painting'],
  },
  {
    slug: 'universities-of-darbhanga', section: 'today', kind: 'institution', nature: 'contemporary', sortOrder: 2, lat: 26.157, lng: 85.9, regions: ['Darbhanga'],
    en: {
      title: 'Universities of Darbhanga',
      summary: 'Lalit Narayan Mithila University and Kameshwar Singh Darbhanga Sanskrit University, centres for Maithili and Sanskrit studies.',
      body: '**Kameshwar Singh Darbhanga Sanskrit University** (founded 1961) occupies palace buildings given by the last Maharaja of Darbhanga. **Lalit Narayan Mithila University** (founded 1972) has a Maithili department and colleges across north Bihar. Both continue Mithila’s scholarly tradition.',
    },
    hi: { title: 'दरभंगा के विश्वविद्यालय' },
    sources: ['lnmu', 'ksdsu'], related: ['raj-darbhanga', 'darbhanga'],
  },
  {
    slug: 'tirhuta-revival', section: 'today', kind: 'initiative', nature: 'contemporary', sortOrder: 3,
    en: {
      title: 'Reviving Tirhuta',
      summary: 'Since Tirhuta entered Unicode, fonts, keyboards, classes and signboards have brought the script back into use.',
      body: 'With Tirhuta encoded in Unicode since 2014, volunteers have made digital fonts and keyboard layouts and run online and village classes. Some families now print wedding invitations and nameplates in the script.',
    },
    hi: { title: 'तिरहुता का पुनर्जागरण' },
    sources: ['unicodeTirhuta', 'tirhuta'], media: [['tirhutaConsonants', 'cover']], related: ['tirhuta-script'],
  },
  {
    slug: 'mithila-painting-today', section: 'today', kind: 'creator', nature: 'contemporary', sortOrder: 4,
    en: {
      title: 'Mithila painting today',
      summary: 'From village courtyards to galleries, fashion and climate activism: new subjects in an old art.',
      body: 'Contemporary Mithila painters address subjects their grandmothers did not: trains and aeroplanes, elections, the pandemic, women’s rights, climate change. In the "tree-ordination" campaigns in the region, trees were painted with deities to discourage felling. The art also appears on saris, home goods and digital media, raising debates about authorship and fair pay.',
    },
    hi: { title: 'आज की मिथिला चित्रकला' },
    sources: ['madhubaniArt', 'dulari'], media: [['mbArtist', 'cover']], related: ['madhubani-painting', 'dulari-devi', 'baua-devi'],
  },
  {
    slug: 'maithili-digital', section: 'today', kind: 'creator', nature: 'contemporary', sortOrder: 5,
    en: {
      title: 'Maithili online',
      summary: 'YouTube singers, Instagram creators and online communities are bringing Maithili to a new generation, in Mithila and in the diaspora.',
      body: 'Maithili songs, comedy, cooking and explainers now reach large audiences online. Singers such as **Maithili Thakur** grew their audiences on YouTube. Many creators explain rituals and festivals for young people growing up away from Mithila.\n\nMithilangan links to their work through official embeds and links, never by re-uploading it.',
    },
    hi: { title: 'ऑनलाइन मैथिली' },
    sources: ['maithiliThakur', 'ytMaithiliThakur'], related: ['maithili-thakur'],
  },
];
