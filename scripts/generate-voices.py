import asyncio
import json
from pathlib import Path
import edge_tts

OUT_DIR = Path(__file__).resolve().parent.parent / "public" / "audio"

VOICE_ID = "id-ID-GadisNeural"
VOICE_EN = "en-US-AnaNeural"

PHRASES_ID: dict[str, str] = {
    "welcome": "Hai Fiore sayang! Yuk kita main sama hewan, dinosaurus, warna, dan musik!",
    "fiore_hi": "Hai! Aku Fiore!",
    "egg": "Wah, ada bayi dino lucu di dalam telur!",
    "night": "Waktunya bobok, Fiore! Selamat malam semuanya!",
    "morning": "Selamat pagi, Fiore sayang! Ayo main lagi!",
    "praise_generic": "Yey, pintar sekali Fiore!",
    "music_intro": "Ayo kita main musik pelangi!",
    "colors_intro": "Ayo pecahkan balon warna-warni!",
    "colors_free": "Bebas pecahkan balon sesukamu!",
    "count_again": "Yuk kita hitung pelan-pelan bareng lagi ya Fiore!",
    "count_range_5": "Tebak angka satu sampai lima!",
    "count_range_10": "Tebak angka satu sampai sepuluh!",
    "test_voice": "Hai Fiore sayang! Coba cari Kucing ya!",

    # Numbers 1-10
    "num_1": "Satu!",
    "num_2": "Dua!",
    "num_3": "Tiga!",
    "num_4": "Empat!",
    "num_5": "Lima!",
    "num_6": "Enam!",
    "num_7": "Tujuh!",
    "num_8": "Delapan!",
    "num_9": "Sembilan!",
    "num_10": "Sepuluh!",

    # Counting quiz questions
    "count_q_duck": "Fiore, ada berapa bebeknya?",
    "count_q_balloon-red": "Fiore, ada berapa balon merah?",
    "count_q_trex": "Fiore, ada berapa dinosaurusnya?",
    "count_q_balloon-yellow": "Fiore, ada berapa balon kuning?",
    "count_q_cat": "Fiore, ada berapa kucingnya?",
    "count_q_balloon-blue": "Fiore, ada berapa balon biru?",
    "count_q_rabbit": "Fiore, ada berapa kelincinya?",
    "count_q_balloon-green": "Fiore, ada berapa balon hijau?",
    "count_q_panda": "Fiore, ada berapa pandanya?",

    # Vehicles
    "vehicle_car": "Ini Mobil! Bunyinya tin tin!",
    "vehicle_train": "Ini Kereta Api! Tut tut gujes gujes!",
    "vehicle_plane": "Ini Pesawat terbang! Wuuusss!",
    "vehicle_firetruck": "Ini Truk Pemadam! Ngiung ngiung!",
    "vehicle_boat": "Ini Kapal layar! Tooot tooot!",

    # Traffic light, Bubble Wash & Passengers
    "traffic_red": "Lampu merah! Berhenti dulu ya!",
    "traffic_yellow": "Lampu kuning! Jalan pelan-pelan!",
    "traffic_green": "Lampu hijau! Ayo jalan kencang!",
    "vehicle_wash": "Asyik! Cuci busa sampai bersih berkilau!",
    "passenger_cat": "Meong! Kucing lucu naik ikut jalan-jalan!",
    "passenger_duck": "Kwek kwek! Bebek lucu ikut naik ya!",
    "passenger_trex": "Roaar! Dino T-Rex ikut jalan-jalan!",
    "passenger_none": "Penumpang turun dulu ya!",

    # Shadow Match
    "shadow_intro": "Yuk cocokkan bayangan hewan dan dino ya, Fiore!",
    "shadow_wrong": "Hehe, belum sama bentuknya! Coba lihat bayangannya lagi ya!",

    # Alphabet A-Z
    "abc_intro": "Ayo belajar huruf A sampai Z bersama hewan dan dino!",

    # Stories
    "story_intro": "Waktunya dongeng bersama Fiore!",
    "story_sleepy_kitty_0": "Suatu pagi yang cerah di padang bunga, Lonceng Bintang kesayangan Kucing berbunyi ting-ting! Tiba-tiba angin nakal bertiup wush dan menerbangkan lonceng itu ke awan.",
    "story_sleepy_kitty_1": "Kucing berlari mencari ke balik semak bunga... Cilukba! Meong! Wah, di atas sana lonceng emasnya masih berkilau memanggil mereka!",
    "story_sleepy_kitty_2": "Fiore pun mengajak Kucing naik balon udara warna-warni untuk menyusul ke langit! Semakin tinggi mereka terbang, semakin dekat kilau Lonceng Bintang di depan.",
    "story_sleepy_kitty_3": "Boing, boing! Di tengah perjalanan, Kucing mendarat di awan empuk seperti trampolin! Setiap lompatan tingginya membuat angin lembut berdenting membalas suara lonceng.",
    "story_sleepy_kitty_4": "Di atas awan senja berwarna jingga keemasan, Kelinci baik hati melompat menangkap Lonceng Bintang itu! Hore, Lonceng Bintang akhirnya kembali ke pelukan Kucing.",
    "story_sleepy_kitty_5": "Langit senja perlahan berubah menjadi ungu lembut dan bintang-bintang mulai bermunculan. Balon udara mereka melayang pelan menuju rumah awan sambil diiringi denting lonceng yang tenang.",
    "story_sleepy_kitty_6": "Sampai di kasur awan yang hangat, Kucing meringkuk di atas bantal empuk sambil mendengar lagu tidur dari loncengnya. Hoaam... mata Kucing mulai terasa berat.",
    "story_sleepy_kitty_7": "Kini Lonceng Bintang tertidur manis di samping mereka, menjaga mimpi indah sepanjang malam. Fiore dan Kucing pun terlelap pulas... Selamat malam, sayang.",
    "story_dino_egg_0": "Di lembah gunung berapi mini yang hangat, sebutir telur berbintik hijau tiba-tiba bergoyang ke kiri dan ke kanan! Ada suara ketukan kecil dari dalam... tok, tok, siapa ya yang mau keluar?",
    "story_dino_egg_1": "Krak! Telurnya menetas menjadi bayi T-Rex mungil yang menggemaskan! Karena mencium serbuk bunga, dia bersin... Hatsyii! Ajaibnya, keluar gelembung warna-warni yang berkilau!",
    "story_dino_egg_2": "Setelah bersin besar, perut bayi T-Rex langsung keroncongan lapar! Untung ada Kakak Brachiosaurus berleher tinggi yang menjatuhkan daun segar lembut untuk makan siang mereka.",
    "story_dino_egg_3": "Perut sudah kenyang, kini bayi T-Rex dan Triceratops main kejar-kejaran seru mengejar gelembung ajaib di antara batu lumut! Mereka tertawa riang sampai tak sadar matahari mulai turun.",
    "story_dino_egg_4": "Langit berubah jingga keemasan dan angin sore mulai terasa sejuk! Dari atas langit, Pterodactyl terbang meluncur lembut memanggil mereka untuk mengantar pulang sebelum malam tiba.",
    "story_dino_egg_5": "Pterodactyl menuntun mereka masuk ke dalam gua kristal yang tenang dan agak gelap! Lalu bayi T-Rex bersin pelan lagi... hap! Gelembung ajaibnya menyalakan kristal hingga bersinar ungu dan biru!",
    "story_dino_egg_6": "Di sudut gua yang hangat, Fiore sudah menyiapkan sarang daun lembut penuh lumut wangi! Bayi T-Rex meringkuk manis, mengibaskan ekornya pelan, dan mulai mengantuk.",
    "story_dino_egg_7": "Cahaya kristal berkilau tenang bagai lampu tidur alam semesta! Di dalam pelukan sarang hangat, semua sahabat dino pun tertidur pulas... Selamat malam, Dino kecil.",
    "story_rainbow_ride_0": "Tut, tut, gujes-gujes! Pagi ini Fiore dan Kucing berangkat naik kereta warna-warni membawa undangan rahasia untuk pesta kejutan di Pulau Salju!",
    "story_rainbow_ride_1": "Kereta berhenti di stasiun hutan yang rimbun! Monyet ceria langsung melompat naik sambil membawa sesisir pisang kuning manis untuk hidangan pesta nanti.",
    "story_rainbow_ride_2": "Lanjut menyusuri pantai yang cerah, mereka bertemu Gajah yang sedang bermain air! Gajah menyemprotkan air mancur pelangi berkilau untuk mencuci kereta sampai bersih dan wangi!",
    "story_rainbow_ride_3": "Akhirnya kereta tiba di Pulau Salju yang sejuk dan berkilau putih! Di atas bukit es, Penguin kecil meluncur wuuus menyambut kedatangan teman-temannya dengan tawa gembira!",
    "story_rainbow_ride_4": "Saat langit senja memerah jingga, semua berkumpul membuat boneka salju bertopi merah lucu! Fiore, Kucing, dan Penguin menari riang sambil menikmati pisang manis bersama.",
    "story_rainbow_ride_5": "Pesta selesai dan kepingan salju mulai turun pelan di langit ungu senja! Lampu hangat kereta menyala terang saat mereka semua naik kembali untuk perjalanan pulang.",
    "story_rainbow_ride_6": "Di dalam gerbong tidur yang nyaman dan hangat, angin dingin di luar terasa jauh sekali! Kucing menyeruput susu hangatnya sampai habis, lalu menguap... hoaam, hangat sekali!",
    "story_rainbow_ride_7": "Dengung roda kereta berayun pelan bagai lagu nina bobo di malam berbintang! Fiore, Kucing, dan Penguin pun tertidur nyenyak memimpikan pesta salju yang indah... Selamat malam!",
    "story_goodnight_0": "Saat senja turun di Desa Lentera, langit mulai redup tapi sang Bulan ternyata malu-malu bersembunyi di balik awan empuk! Panda menengadah khawatir karena desa kecil itu butuh cahayanya.",
    "story_goodnight_1": "Fiore tersenyum lalu menyalakan sebuah lentera emas hangat bersama Panda! Mereka berjalan pelan menyusuri desa untuk mengajak teman-teman membuat cahaya indah bagi sang Bulan.",
    "story_goodnight_2": "Di tepi kolam teratai yang tenang, Katak hijau ikut menyambut mereka dengan nyanyian lembut... Krok, krok! Lagu merdunya memanggil kunang-kunang menari di atas air.",
    "story_goodnight_3": "Kura-kura bijak menunjuk ke angkasa ungu sambil berbisik pelan: lihat, ada bintang jatuh berkilau melintas! Mereka pun berdoa agar Bulan berani keluar dan tersenyum lagi.",
    "story_goodnight_4": "Kembali ke desa, semua sahabat mengangkat lentera kertas mereka tinggi-tinggi dan melepaskannya ke langit malam! Puluhan lentera emas pun melayang naik seperti bintang-bintang hangat.",
    "story_goodnight_5": "Melihat lentera yang begitu cantik menemani langit, rasa malu Bulan pun hilang! Bulan perlahan mengintip keluar dari awan dan tersenyum terang memeluk seluruh desa dengan cahayanya.",
    "story_goodnight_6": "Hati Panda terasa tenang dan bahagia saat masuk ke kamar tidur yang hangat! Dia memeluk bantal bulan sabit yang empuk, menarik selimutnya, dan mulai memejamkan mata pelan-pelan.",
    "story_goodnight_7": "Dari jendela malam, sang Bulan tersenyum lembut menjaga tidur Fiore, Panda, Kucing, dan Katak! Semua lampu desa berbisik tenang... Selamat malam, semoga mimpi indah.",

    # Daily Care
    "care_intro": "Ayo kita rawat teman lucu bersama Fiore!",
    "care_bath": "Splash splash! Mandi busa wangi biar segar!",
    "care_brush": "Sikat sikat giginya biar bersih berkilau!",
    "care_eat": "Nyam nyam! Makan buah sehat biar kuat!",
    "care_sleep": "Sttt... waktunya bobok nyenyak! Mimpi indah!",
    "care_buddy_cat": "Ayo kita rawat Kucing manis!",
    "care_buddy_trex": "Ayo kita rawat bayi Dino T-Rex!",
    "care_buddy_duck": "Ayo kita rawat Bebek lucu!",
    "care_buddy_panda": "Ayo kita rawat Panda imut!",
    "care_pet_head": "Mrrr... senang sekali dielus Fiore!",
    "care_tickle": "Hihi geli! Perutnya dikelitik Fiore!",
    "care_bell": "Kring kring! Lonceng manisnya berbunyi!",
    "care_tail": "Wush wush! Ekornya bergoyang senang!",
    "care_duck": "Kwek kwek! Bebek karetnya ikut mandi!",
    "care_clean_done": "Wah! Sudah bersih wangi berkilau!",
    "care_brush_done": "Cling! Giginya sudah putih bersih berkilau!",
    "care_eat_fish": "Nyam nyam! Ikan segar kesukaan Kucing!",
    "care_eat_milk": "Slurp! Susu hangat manis bikin sehat!",
    "care_eat_apple": "Nyam nyam! Apel merah renyah dan sehat!",
    "care_play": "Asyik! Ayo main bola benang bareng!",
    "care_dress_bow": "Wah! Pita pink manis sekali!",
    "care_dress_crown": "Keren! Pakai mahkota emas!",
    "care_dress_hat": "Hore! Topi pesta warna-warni!",
    "care_dress_glasses": "Lucunya! Kacamata bintang!",
    "care_dress_none": "Aksesorinya dilepas dulu ya!",
    "care_wake": "Selamat pagi! Sudah bangun segar lagi!",
    "care_love_full": "Yey! Kucing dan teman-teman sayang sekali sama Fiore!",
    "care_need_eat": "Perutnya lapar! Yuk kasih makan!",
    "care_need_bath": "Ayo mandi busa biar segar!",
    "care_need_brush": "Yuk sikat gigi biar bersih!",
    "care_need_play": "Ayo main bola benang bareng!",
    "care_need_sleep": "Hoaam... waktunya bobok siang!",

    # Garden (Kebun Buah & Sayur)
    "garden_intro": "Ayo petik buah dan sayur segar di kebun Fiore!",
    "garden_free": "Bebas petik buah atau sayur sesukamu ya!",
    "garden_harvest_all": "Asyik! Semua buah dan sayur masuk keranjang!",

    # Paint (Lukis Jari & Stempel)
    "paint_intro": "Ayo melukis dengan jari dan stempel lucu, Fiore!",
    "paint_rainbow": "Wah! Kuas warna pelangi ajaib!",
    "paint_stamp": "Ayo tempel stempel lucu di kertas!",
    "paint_clear": "Kertas sudah bersih kembali! Ayo lukis lagi!",
    "paint_save": "Yey! Lukisan Fiore sudah tersimpan!",

    # Weather, Living Props & Home Map
    "weather_sunny": "Hari cerah berpelangi bersama matahari tersenyum!",
    "weather_rain": "Tik tik tik! Hujan turun, Fiore buka payung ungu!",
    "weather_snow": "Brrr! Salju putih lembut turun di pulau Fiore!",
    "prop_sun": "Hai matahari tersenyum cerah!",
    "prop_cloud": "Awan empuk seperti kapas di langit!",
    "prop_tree": "Pohon rindang bergoyang tertiup angin!",
    "prop_butterfly": "Kupu-kupu cantik terbang menari!",
    "home_welcome": "Pilih pulau bermain yang Fiore suka ya!",
}

PHRASES_EN: dict[str, str] = {
    "welcome": "Hi sweet Fiore! Let us play with animals, dinosaurs, colors, and music!",
    "fiore_hi": "Hi! I am Fiore!",
    "egg": "Whoa! There is a cute baby dino inside the egg!",
    "night": "Time to sleep, Fiore! Goodnight everyone!",
    "morning": "Good morning, sweet Fiore! Let us play again!",
    "praise_generic": "Yay! Great job Fiore!",
    "music_intro": "Let us play rainbow music!",
    "colors_intro": "Let us pop the colorful balloons!",
    "colors_free": "Pop any balloon you like!",
    "count_again": "Let us count together again, Fiore!",
    "count_range_5": "Guess numbers one to five!",
    "count_range_10": "Guess numbers one to ten!",
    "test_voice": "Hi sweet Fiore! Try to find the Cat!",

    "num_1": "One!",
    "num_2": "Two!",
    "num_3": "Three!",
    "num_4": "Four!",
    "num_5": "Five!",
    "num_6": "Six!",
    "num_7": "Seven!",
    "num_8": "Eight!",
    "num_9": "Nine!",
    "num_10": "Ten!",

    "count_q_duck": "Fiore, how many ducks are there?",
    "count_q_balloon-red": "Fiore, how many red balloons are there?",
    "count_q_trex": "Fiore, how many dinosaurs are there?",
    "count_q_balloon-yellow": "Fiore, how many yellow balloons are there?",
    "count_q_cat": "Fiore, how many cats are there?",
    "count_q_balloon-blue": "Fiore, how many blue balloons are there?",
    "count_q_rabbit": "Fiore, how many rabbits are there?",
    "count_q_balloon-green": "Fiore, how many green balloons are there?",
    "count_q_panda": "Fiore, how many pandas are there?",

    "vehicle_car": "This is a Car! Beep beep!",
    "vehicle_train": "This is a Train! Choo choo!",
    "vehicle_plane": "This is an Airplane! Whoooosh!",
    "vehicle_firetruck": "This is a Fire Truck! Wee woo!",
    "vehicle_boat": "This is a Boat! Toot toot!",

    # Traffic light, Bubble Wash & Passengers
    "traffic_red": "Red light! Stop right here!",
    "traffic_yellow": "Yellow light! Go slow and steady!",
    "traffic_green": "Green light! Let us go fast!",
    "vehicle_wash": "Yay! Bubble wash until sparkling clean!",
    "passenger_cat": "Meow! Cute Kitty hopped on for a ride!",
    "passenger_duck": "Quack quack! Cute Duck is riding along!",
    "passenger_trex": "Roar! T-Rex dino is riding along!",
    "passenger_none": "Passenger hopped off for a rest!",

    # Shadow Match
    "shadow_intro": "Let us match the animal and dino shadows, Fiore!",
    "shadow_wrong": "Hehe, not quite the same shape! Look at the shadow again!",

    # Alphabet A-Z
    "abc_intro": "Let us learn letters A to Z with cute animals and dinos!",

    # Stories
    "story_intro": "Story time with Fiore!",
    "story_sleepy_kitty_0": "One bright morning in the flower meadow, Kitty's favorite golden Star Bell rang ting-ting! Suddenly, a playful wind blew whoosh and carried it up toward the clouds.",
    "story_sleepy_kitty_1": "Kitty ran to peek behind the flower bush... Peekaboo! Meow! Look high above, the golden Star Bell was still sparkling and calling out to them!",
    "story_sleepy_kitty_2": "So Fiore invited Kitty into a colorful hot air balloon to chase it through the sky! Higher and higher they floated, getting closer to the shining Star Bell ahead.",
    "story_sleepy_kitty_3": "Boing, boing! Halfway up, Kitty landed on a fluffy cloud like a bouncy trampoline! Every silly bounce tickled the wind into ringing a gentle chime back.",
    "story_sleepy_kitty_4": "On a golden sunset cloud, kind little Rabbit leaped up and caught the runaway Star Bell! Hooray, the golden bell was safely back in Kitty's paws at last.",
    "story_sleepy_kitty_5": "The sunset sky softly turned twilight purple as little stars began to twinkle. Their balloon drifted gently homeward to a lullaby hum from the golden bell.",
    "story_sleepy_kitty_6": "Back on their cozy cloud bed, Kitty snuggled into the soft pillow listening to the bell's sleepy chime. Yaaawn... Kitty's little eyes grew heavy and warm.",
    "story_sleepy_kitty_7": "Now the Star Bell rested beside them, glowing softly to guard their sweet dreams. Soon Fiore and Kitty drifted fast asleep... Goodnight, little sweetheart.",
    "story_dino_egg_0": "In the warm mini volcano valley, a big green-spotted egg suddenly wobbled left and right! Tap, tap went a tiny sound inside... who could be ready to pop out?",
    "story_dino_egg_1": "Crack! Out popped a tiny baby T-Rex with the sweetest smile! Tickled by flower dust, he gave a giant sneeze... Achoo! Magical rainbow bubbles floated everywhere!",
    "story_dino_egg_2": "After that big sneeze, baby T-Rex heard his little tummy rumble! Luckily, tall Brachiosaurus reached high and dropped tender green leaves right down for lunch.",
    "story_dino_egg_3": "With a full happy tummy, baby T-Rex chased the drifting magic bubbles with Triceratops around mossy rocks! They giggled so much they barely noticed the sun dipping low.",
    "story_dino_egg_4": "The sky turned golden orange as the evening breeze grew cool! High overhead, Pterodactyl glided softly and called them to follow the path home before dark.",
    "story_dino_egg_5": "Pterodactyl led them safely into a quiet, shadowy crystal cave! Then baby T-Rex gave one tiny sneeze... achoo! His magic bubbles woke the crystals into a soft purple and blue glow!",
    "story_dino_egg_6": "In a warm corner of the cave, Fiore tucked a soft nest of fragrant leaves! Baby T-Rex curled up snugly, swished his tiny tail slowly, and began to feel sleepy.",
    "story_dino_egg_7": "The gentle crystals shimmered softly like nature's own nightlight! Safe inside their cozy leafy nest, every little dino fell fast asleep... Goodnight, sweet baby dino.",
    "story_rainbow_ride_0": "Choo, choo, chugga-chugga! This morning Fiore and Kitty boarded the bright express train with a secret invitation for a Snow Island surprise party!",
    "story_rainbow_ride_1": "At the lush jungle station, the train slowed down with a hiss! Cheerful Monkey hopped right aboard carrying sweet yellow bananas for their party feast.",
    "story_rainbow_ride_2": "Rolling past the sunny beach shore, they waved to playful Elephant! With a happy paaaaw, Elephant sprayed a sparkling rainbow fountain to wash the train shiny clean!",
    "story_rainbow_ride_3": "At last the train arrived at sparkling Snow Island! Down the icy white hill came little Penguin sliding wheee to greet every arriving friend with giggles!",
    "story_rainbow_ride_4": "Under the warm sunset sky, everyone built a jolly snowman wearing a bright red hat! Fiore, Kitty, and Penguin danced in a circle while sharing their sweet party snacks.",
    "story_rainbow_ride_5": "As the party ended, soft snowflakes drifted down in the quiet twilight sky! The train's golden headlamp glowed warmly as everyone climbed back in for the ride home.",
    "story_rainbow_ride_6": "Inside the cozy sleeper car, the chilly snow outside felt far away! Kitty sipped every last drop of warm milk and gave a sleepy yawn... oh, so warm and snug!",
    "story_rainbow_ride_7": "Clickety-clack went the gentle wheels like a soothing lullaby under the stars! Fiore, Kitty, and Penguin drifted to sleep dreaming of snowy giggles... Sweet dreams!",
    "story_goodnight_0": "At sunset over Lantern Village, the sky grew dim because the shy Moon was hiding behind a fluffy cloud! Panda looked up worriedly, wishing their quiet village had her gentle glow.",
    "story_goodnight_1": "Fiore smiled and lit a warm golden lantern alongside Panda! Together they strolled softly through the village to gather glowing lights and cheer the Moon back out.",
    "story_goodnight_2": "By the calm lily pond, little green Frog greeted their lantern with a gentle song... Ribbit, ribbit! His sweet melody invited tiny fireflies to dance over the water.",
    "story_goodnight_3": "Wise old Turtle pointed up to the twilight sky and whispered softly: look, a sparkling shooting star! Everyone closed their eyes and wished for the shy Moon to smile again.",
    "story_goodnight_4": "Back in the village, all the friends lifted warm paper lanterns and let them float into the night! Dozens of golden lights drifted upward like friendly little stars to say hello.",
    "story_goodnight_5": "Seeing the warm lanterns floating beside her, the Moon wasn't shy anymore! She peeked softly out from the clouds and beamed a bright, loving smile down on the village.",
    "story_goodnight_6": "Panda's heart felt so warm and peaceful back inside the cozy bedroom! He hugged his fluffy crescent-moon pillow tightly, tucked under the blanket, and slowly closed his eyes.",
    "story_goodnight_7": "Through the starry window, the smiling Moon watched gently over Fiore, Panda, Kitty, and Frog! All the village lights whispered softly... Goodnight, and sweetest dreams.",

    # Daily Care
    "care_intro": "Let us take care of our cute friend with Fiore!",
    "care_bath": "Splash splash! Bubble bath time so clean!",
    "care_brush": "Brush brush teeth until shiny bright!",
    "care_eat": "Yum yum! Healthy fruit snack time!",
    "care_sleep": "Shhh... sleepy time! Sweet dreams!",
    "care_buddy_cat": "Let us care for sweet Kitty!",
    "care_buddy_trex": "Let us care for baby T-Rex!",
    "care_buddy_duck": "Let us care for cute Duck!",
    "care_buddy_panda": "Let us care for cute Panda!",
    "care_pet_head": "Purr... so happy to be petted!",
    "care_tickle": "Hehe ticklish belly!",
    "care_bell": "Jingle jingle! Sweet little bell!",
    "care_tail": "Swish swish! Happy wagging tail!",
    "care_duck": "Squeak squeak! Rubber ducky bath!",
    "care_clean_done": "Whoa! Sparkling clean and fresh!",
    "care_brush_done": "Sparkle! Teeth are shiny clean!",
    "care_eat_fish": "Yum yum! Fresh fish snack!",
    "care_eat_milk": "Slurp! Warm yummy milk!",
    "care_eat_apple": "Yum yum! Crunchy sweet red apple!",
    "care_play": "Yay! Let us play with the yarn ball!",
    "care_dress_bow": "Whoa! Sweet pink bow!",
    "care_dress_crown": "Cool! Wearing a golden crown!",
    "care_dress_hat": "Yay! Colorful party hat!",
    "care_dress_glasses": "So cute! Starry glasses!",
    "care_dress_none": "Taking off the accessory!",
    "care_wake": "Good morning! Awake and bright!",
    "care_love_full": "Yay! Everyone loves sweet Fiore so much!",
    "care_need_eat": "Tummy is hungry! Snack time!",
    "care_need_bath": "Time for a bubbly bath!",
    "care_need_brush": "Let us brush teeth clean!",
    "care_need_play": "Let us play with yarn!",
    "care_need_sleep": "Yawn... sleepy nap time!",

    # Garden
    "garden_intro": "Let us pick fresh fruits and veggies in Fiore garden!",
    "garden_free": "Pick any fruit or veggie you like!",
    "garden_harvest_all": "Yay! All fruits and veggies are in the basket!",

    # Paint
    "paint_intro": "Let us finger paint and add cute stamps, Fiore!",
    "paint_rainbow": "Whoa! Magic rainbow brush!",
    "paint_stamp": "Tap the paper to place cute stamps!",
    "paint_clear": "All clean! Let us paint a new picture!",
    "paint_save": "Yay! Fiore painting is saved!",

    # Weather, Living Props & Home Map
    "weather_sunny": "Sunny rainbow day with a smiling sun!",
    "weather_rain": "Pitter patter! Rain is falling, Fiore opened her umbrella!",
    "weather_snow": "Brrr! Soft white snowflakes are falling on Fiore island!",
    "prop_sun": "Hi bright smiling sun!",
    "prop_cloud": "Fluffy cloud floating in the sky!",
    "prop_tree": "The leafy tree sways in the breeze!",
    "prop_butterfly": "Pretty butterfly fluttering by!",
    "home_welcome": "Pick a play island you like, Fiore!",
}

CRITTERS = [
    ("cat", "Kucing", "Cat", "Meong!", "Meow!", "Ikan", "Fish"),
    ("dog", "Anjing", "Puppy", "Guk guk!", "Woof woof!", "Apel", "Apple"),
    ("cow", "Sapi", "Cow", "Mooo!", "Mooo!", "Rumput", "Grass"),
    ("duck", "Bebek", "Duck", "Kwek kwek!", "Quack quack!", "Beri", "Berry"),
    ("elephant", "Gajah", "Elephant", "Paaaw!", "Paaaw!", "Apel", "Apple"),
    ("lion", "Singa", "Lion", "Auuuum!", "Roaaar!", "Apel", "Apple"),
    ("rabbit", "Kelinci", "Rabbit", "Hop hop!", "Hop hop!", "Wortel", "Carrot"),
    ("panda", "Panda", "Panda", "Nyam nyam!", "Munch munch!", "Bambu", "Bamboo"),
    ("giraffe", "Jerapah", "Giraffe", "Nyam nyam!", "Munch munch!", "Daun", "Leaf"),
    ("monkey", "Monyet", "Monkey", "Uuu aaa!", "Ooh ooh!", "Pisang", "Banana"),
    ("sheep", "Domba", "Sheep", "Mbeeek!", "Baa baa!", "Rumput", "Grass"),
    ("penguin", "Penguin", "Penguin", "Wek wek!", "Honk honk!", "Ikan", "Fish"),
    ("frog", "Katak", "Frog", "Krok krok!", "Ribbit ribbit!", "Beri", "Berry"),
    ("chicken", "Ayam", "Chicken", "Kukuruyuk!", "Cluck cluck!", "Biji", "Seeds"),
    ("zebra", "Zebra", "Zebra", "Hiii!", "Neigh!", "Rumput", "Grass"),
    ("turtle", "Kura-kura", "Turtle", "Pelan pelan!", "Slow and steady!", "Daun", "Leaf"),
    ("trex", "T-Rex", "T-Rex", "Roaar!", "Roaaar!", "Apel", "Apple"),
    ("triceratops", "Triceratops", "Triceratops", "Brrrm!", "Brrrm!", "Daun", "Leaf"),
    ("brachiosaurus", "Brachiosaurus", "Brachiosaurus", "Huuuu!", "Huuuu!", "Daun", "Leaf"),
    ("stegosaurus", "Stegosaurus", "Stegosaurus", "Tup tup!", "Stomp stomp!", "Beri", "Berry"),
    ("pterodactyl", "Pterodactyl", "Pterodactyl", "Kiiiw!", "Screech!", "Ikan", "Fish"),
    ("ankylosaurus", "Ankylosaurus", "Ankylosaurus", "Bum bum!", "Thump thump!", "Beri", "Berry"),
]

for cid, n_id, n_en, s_id, s_en, t_id, t_en in CRITTERS:
    PHRASES_ID[f"critter_{cid}"] = f"Ini {n_id}! {s_id}"
    PHRASES_ID[f"find_{cid}"] = f"Fiore, coba cari {n_id}!"
    PHRASES_ID[f"praise_{cid}"] = f"Yey, pintar sekali Fiore! Itu {n_id}!"
    PHRASES_ID[f"feed_{cid}"] = f"Nyam nyam! {n_id} suka makan {t_id}!"
    PHRASES_ID[f"pet_{cid}"] = f"Wah, {n_id} senang sekali dielus Fiore!"
    PHRASES_ID[f"wrong_{cid}"] = f"Hehe, itu {n_id}, {s_id}"
    PHRASES_ID[f"shadow_win_{cid}"] = f"Yey! Cocok sekali Fiore! Itu bayangan {n_id}!"

    PHRASES_EN[f"critter_{cid}"] = f"This is a {n_en}! {s_en}"
    PHRASES_EN[f"find_{cid}"] = f"Fiore, try to find the {n_en}!"
    PHRASES_EN[f"praise_{cid}"] = f"Yay, great job Fiore! That is the {n_en}!"
    PHRASES_EN[f"feed_{cid}"] = f"Yum yum! {n_en} loves {t_en}!"
    PHRASES_EN[f"pet_{cid}"] = f"Aww, {n_en} loves gentle pats!"
    PHRASES_EN[f"wrong_{cid}"] = f"Hehe, that is {n_en}, {s_en}"
    PHRASES_EN[f"shadow_win_{cid}"] = f"Yay! Great match Fiore! That is the {n_en} shadow!"

COLORS = [
    ("red", "Merah", "Red", "Hati", "Heart"),
    ("yellow", "Kuning", "Yellow", "Bintang", "Star"),
    ("blue", "Biru", "Blue", "Lingkaran", "Circle"),
    ("green", "Hijau", "Green", "Kotak", "Cube"),
    ("purple", "Ungu", "Purple", "Permata", "Diamond"),
    ("orange", "Oranye", "Orange", "Kerucut", "Cone"),
]

for col_id, c_id, c_en, sh_id, sh_en in COLORS:
    PHRASES_ID[f"color_{col_id}"] = f"{sh_id} warna {c_id}!"
    PHRASES_ID[f"find_color_{col_id}"] = f"Fiore, coba pecahkan warna {c_id}!"
    PHRASES_ID[f"praise_color_{col_id}"] = f"Yey, pintar sekali Fiore! Itu warna {c_id}!"
    PHRASES_ID[f"wrong_color_{col_id}"] = f"Itu warna {c_id}!"

    PHRASES_EN[f"color_{col_id}"] = f"{c_en} {sh_en}!"
    PHRASES_EN[f"find_color_{col_id}"] = f"Fiore, pop the {c_en} balloon!"
    PHRASES_EN[f"praise_color_{col_id}"] = f"Yay, great job Fiore! That is {c_en}!"
    PHRASES_EN[f"wrong_color_{col_id}"] = f"That is {c_en}!"

ABC = [
    ("A", "Anjing", "Puppy", "Guk guk!", "Woof woof!"),
    ("B", "Bebek", "Duck", "Kwek kwek!", "Quack quack!"),
    ("C", "Cicak", "Gecko", "Tek tek!", "Chirp chirp!"),
    ("D", "Dinosaurus", "Dinosaur", "Huuuu!", "Huuuu!"),
    ("E", "Elang", "Eagle", "Kiiiw!", "Swoosh!"),
    ("F", "Flamingo", "Flamingo", "Honk honk!", "Honk honk!"),
    ("G", "Gajah", "Elephant", "Paaaw!", "Paaaw!"),
    ("H", "Harimau", "Tiger", "Grrr!", "Grrr!"),
    ("I", "Ikan", "Fish", "Blub blub!", "Blub blub!"),
    ("J", "Jerapah", "Giraffe", "Nyam nyam!", "Munch munch!"),
    ("K", "Kucing", "Cat", "Meong!", "Meow!"),
    ("L", "Lebah", "Bee", "Bzzz!", "Bzzz!"),
    ("M", "Monyet", "Monkey", "Uuu aaa!", "Ooh ooh!"),
    ("N", "Nuri", "Parrot", "Cuit cuit!", "Chirp chirp!"),
    ("O", "Orangutan", "Orangutan", "Hoo hoo!", "Hoo hoo!"),
    ("P", "Panda", "Panda", "Nyam nyam!", "Munch munch!"),
    ("Q", "Quetzal", "Quetzal", "Kiiiw!", "Screech!"),
    ("R", "Rusa", "Deer", "Tap tap!", "Tap tap!"),
    ("S", "Singa", "Lion", "Auuuum!", "Roaaar!"),
    ("T", "T-Rex", "T-Rex", "Roaar!", "Roaaar!"),
    ("U", "Ulat", "Caterpillar", "Geli geli!", "Wiggle!"),
    ("V", "Velociraptor", "Velociraptor", "Yip yip!", "Yip yip!"),
    ("W", "Walrus", "Walrus", "Arf arf!", "Arf arf!"),
    ("X", "Xenoceratops", "Xenoceratops", "Brrrm!", "Brrrm!"),
    ("Y", "Yak", "Yak", "Mooo!", "Mooo!"),
    ("Z", "Zebra", "Zebra", "Hiii!", "Neigh!"),
]

for ltr, w_id, w_en, s_id, s_en in ABC:
    PHRASES_ID[f"abc_{ltr}"] = f"{ltr}! {ltr} untuk {w_id}! {s_id}"
    PHRASES_EN[f"abc_{ltr}"] = f"{ltr}! {w_id}, {w_en}! {s_en}"

GARDEN = [
    ("apple", "Apel Merah", "Red Apple", "Apel merah manis sekali!", "Sweet red apple!"),
    ("banana", "Pisang Kuning", "Yellow Banana", "Pisang kuning lembut!", "Soft yellow banana!"),
    ("orange", "Jeruk Oranye", "Orange", "Jeruk segar kaya vitamin!", "Juicy fresh orange!"),
    ("strawberry", "Stroberi", "Strawberry", "Stroberi manis merona!", "Sweet rosy strawberry!"),
    ("carrot", "Wortel", "Carrot", "Wortel sehat kesukaan kelinci!", "Healthy bunny carrot!"),
    ("watermelon", "Semangka", "Watermelon", "Semangka besar menyegarkan!", "Big refreshing watermelon!"),
]

for gid, g_id, g_en, d_id, d_en in GARDEN:
    PHRASES_ID[f"garden_{gid}"] = f"Ini {g_id}! {d_id}"
    PHRASES_ID[f"find_garden_{gid}"] = f"Fiore, coba petik {g_id}!"
    PHRASES_ID[f"praise_garden_{gid}"] = f"Yey, pintar sekali Fiore! Dapat {g_id}!"
    PHRASES_ID[f"wrong_garden_{gid}"] = f"Hehe, itu {g_id}!"

    PHRASES_EN[f"garden_{gid}"] = f"This is {g_en}! {d_en}"
    PHRASES_EN[f"find_garden_{gid}"] = f"Fiore, pick the {g_en}!"
    PHRASES_EN[f"praise_garden_{gid}"] = f"Yay, great job Fiore! You picked {g_en}!"
    PHRASES_EN[f"wrong_garden_{gid}"] = f"Hehe, that is {g_en}!"

COMPARE_ATTRS = [
    ("big", "Besar", "Big"),
    ("small", "Kecil", "Small"),
    ("tall", "Tinggi", "Tall"),
    ("short", "Pendek", "Short"),
]

for aid, a_id, a_en in COMPARE_ATTRS:
    PHRASES_ID[f"compare_ask_{aid}"] = f"Fiore, coba cari yang lebih {a_id}!"
    PHRASES_ID[f"compare_win_{aid}"] = f"Yey! Pintar sekali Fiore! Itu yang lebih {a_id}!"
    PHRASES_ID[f"compare_wrong_{aid}"] = f"Hehe, yuk lihat lagi mana yang lebih {a_id}!"

    PHRASES_EN[f"compare_ask_{aid}"] = f"Fiore, find the {a_en.lower()} one!"
    PHRASES_EN[f"compare_win_{aid}"] = f"Yay! Great job Fiore! That is the {a_en.lower()} one!"
    PHRASES_EN[f"compare_wrong_{aid}"] = f"Hehe, look again for the {a_en.lower()} one!"


async def synth_one(sem: asyncio.Semaphore, voice: str, rate: str, pitch: str, text: str, dest: Path) -> None:
    if dest.exists() and dest.stat().st_size > 512:
        return
    async with sem:
        for attempt in range(3):
            try:
                comm = edge_tts.Communicate(text=text, voice=voice, rate=rate, pitch=pitch)
                await comm.save(str(dest))
                return
            except Exception as exc:
                if attempt == 2:
                    raise exc
                await asyncio.sleep(0.8)


async def main() -> None:
    id_dir = OUT_DIR / "id"
    en_dir = OUT_DIR / "en"
    id_dir.mkdir(parents=True, exist_ok=True)
    en_dir.mkdir(parents=True, exist_ok=True)

    sem = asyncio.Semaphore(6)
    tasks = []
    calm_suffixes = ("_4", "_5", "_6", "_7")
    for k, txt in PHRASES_ID.items():
        if k.startswith("story_") and k != "story_intro":
            if k.endswith(calm_suffixes):
                tasks.append(synth_one(sem, VOICE_ID, "-10%", "+0Hz", txt, id_dir / f"{k}.mp3"))
            else:
                tasks.append(synth_one(sem, VOICE_ID, "-2%", "+2Hz", txt, id_dir / f"{k}.mp3"))
        else:
            tasks.append(synth_one(sem, VOICE_ID, "+2%", "+4Hz", txt, id_dir / f"{k}.mp3"))
    for k, txt in PHRASES_EN.items():
        if k.startswith("story_") and k != "story_intro":
            if k.endswith(calm_suffixes):
                tasks.append(synth_one(sem, VOICE_EN, "-10%", "-1Hz", txt, en_dir / f"{k}.mp3"))
            else:
                tasks.append(synth_one(sem, VOICE_EN, "-2%", "+1Hz", txt, en_dir / f"{k}.mp3"))
        else:
            tasks.append(synth_one(sem, VOICE_EN, "+0%", "+2Hz", txt, en_dir / f"{k}.mp3"))

    await asyncio.gather(*tasks)
    manifest = {
        "id": [f"/audio/id/{k}.mp3" for k in PHRASES_ID],
        "en": [f"/audio/en/{k}.mp3" for k in PHRASES_EN],
    }
    (OUT_DIR / "manifest.json").write_text(json.dumps(manifest, indent=2), encoding="utf-8")
    print(f"Generated {len(PHRASES_ID)} ID clips and {len(PHRASES_EN)} EN clips + manifest.json.")


if __name__ == "__main__":
    asyncio.run(main())
