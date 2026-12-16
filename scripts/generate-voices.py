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
    "story_dino_egg_0": "Di pulau hijau, Fiore menemukan sebuah telur dino besar!",
    "story_dino_egg_1": "Krak krak! Telurnya menetas, keluar bayi T-Rex lucu!",
    "story_dino_egg_2": "Fiore memberi apel merah manis untuk bayi dino. Nyam nyam!",
    "story_dino_egg_3": "Yey! Fiore dan bayi dino pun menari gembira bersama!",
    "story_rainbow_ride_0": "Pagi cerah, Fiore dan Kucing naik mobil merah jalan-jalan!",
    "story_rainbow_ride_1": "Di jalan mereka bertemu Bebek kuning yang ceria. Kwek kwek!",
    "story_rainbow_ride_2": "Fiore, Kucing, dan Bebek melompat ceria di bawah pelangi!",
    "story_rainbow_ride_3": "Setelah puas bermain, semuanya istirahat manis bersama.",
    "story_goodnight_0": "Sebelum tidur, Fiore dan Panda rajin sikat gigi dulu ya!",
    "story_goodnight_1": "Lihat ke atas, bulan sabit dan bintang mulai bersinar di langit!",
    "story_goodnight_2": "Panda memeluk bantal empuk dan mulai mengantuk. Hoaam...",
    "story_goodnight_3": "Selamat malam Fiore sayang, mimpi indah bersama teman-teman!",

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
    "story_dino_egg_0": "On the green island, Fiore found a big dino egg!",
    "story_dino_egg_1": "Crack crack! The egg hatched into a cute baby T-Rex!",
    "story_dino_egg_2": "Fiore gave a sweet red apple to the baby dino. Yum yum!",
    "story_dino_egg_3": "Yay! Fiore and the baby dino danced happily together!",
    "story_rainbow_ride_0": "One sunny morning, Fiore and Kitty rode the red car!",
    "story_rainbow_ride_1": "On the road they met cheerful yellow Duck. Quack quack!",
    "story_rainbow_ride_2": "Fiore, Kitty, and Duck hopped happily under the rainbow!",
    "story_rainbow_ride_3": "After playing happily, everyone rested sweetly together.",
    "story_goodnight_0": "Before bed, Fiore and Panda brush their teeth clean!",
    "story_goodnight_1": "Look up, the crescent moon and stars begin to shine!",
    "story_goodnight_2": "Panda hugs a soft pillow and gets sleepy. Yawn...",
    "story_goodnight_3": "Goodnight sweet Fiore, sweet dreams with all your friends!",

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
    for k, txt in PHRASES_ID.items():
        tasks.append(synth_one(sem, VOICE_ID, "+2%", "+4Hz", txt, id_dir / f"{k}.mp3"))
    for k, txt in PHRASES_EN.items():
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
