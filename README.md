# Ağıllı Test

[Azərbaycan dili](#azərbaycanca) · [English](#english) · [İnterfeys demosu / Interface demo](https://a-ll-test.vercel.app/) · [GitHub](https://github.com/namazovasenem/A-ll-test)

## Azərbaycanca

**Ağıllı Test** 5–11-ci sinif şagirdləri üçün Azərbaycan dilində riyaziyyat məşq tətbiqinin prototipidir. Məqsəd şagirdin cəbr, həndəsə, statistika və ədədlər üzrə biliklərini yoxlamasına, cavabların izahına baxmasına və daha çox məşq tələb edən mövzuları müəyyənləşdirməsinə kömək etməkdir. Tətbiq müstəqil məşq, dərsdən sonra möhkəmləndirmə və imtahana hazırlıq üçün nəzərdə tutulub.

### Təsdiqlənmiş funksiyalar

| Funksiya | Cari versiyada istifadə |
| --- | --- |
| Hazır testlər | 5–11-ci siniflər üzrə 10 nümunə test paketi. Kataloqda sinif və kateqoriyaya görə filtr və mətnlə axtarış var. Müəllim tərəfindən təyin edilmiş kimi göstərilən testlər əvvəlcədən əlavə olunmuş nümunələrdir. |
| Sual bankı | 48 hazır sual, sinif, mövzu, çətinlik və mənbə üzrə filtrlər. Şagird sualları ayrı-ayrılıqda cavablandıra, izahı aça və seçdiyi suallardan test başlada bilər. Bəzi suallarda diaqram və qrafiklər göstərilir. |
| Fərdi test tərtibi | Tətbiq seçilmiş sinif və mövzuya üstünlük verərək bankdan suallar təklif edir. Şagird əvvəlki nəticələrdə daha zəif olduğu mövzulara üstünlük verə, sualları nəzərdən keçirə və testi saxlaya və ya dərhal başlada bilər. |
| Test və qiymətləndirmə | Bir düzgün cavablı testlər, geri sayım, sualları sonradan baxmaq üçün işarələmə və vaxt bitdikdə avtomatik təqdimetmə. Test bitəndə bal, düzgün cavabların faizi və suallar üzrə izahlar göstərilir. |
| Nəticələr və profil | Cəhd tarixçəsi, mövzu üzrə düzgün cavab faizi, təkrar test və daha zəif mövzu üçün məşq təklifi. Şagird profilində ad, sinif və gündəlik test hədəfi dəyişdirilə bilər. Profil, testlər və nəticələr həmin brauzerdə `localStorage` vasitəsilə saxlanılır. |

### Gemini inteqrasiyası

Kodda Gemini vasitəsilə Azərbaycan dilində dörd variantlı riyaziyyat sualları və qısa həll izahları yaratmaq üçün server inteqrasiyası var. Sorğu sinif, mövzu, istəyə bağlı alt mövzu, çətinlik və sual sayına əsaslanır. Funksiya işlək `GEMINI_API_KEY` və serverin Google Gemini API-yə çıxışını tələb edir. Hazır testlər, sual bankından test tərtibi və qiymətləndirmə üçün açar tələb olunmur. Vercel demosu ilə interfeysə baxa, Gemini rejimini isə yerli Express serveri ilə sınaqdan keçirə bilərsiniz.

### Texnologiyalar

- **İnterfeys** — React, TypeScript və Tailwind CSS. İkonlar üçün Lucide React, animasiyalar üçün Motion.
- **Server və alətlər** — Node.js, Express, Vite, `tsx` və `dotenv`. Asılılıqlar `bun.lock` faylında sabitlənib.
- **Sual generasiyası və məlumatların saxlanması** — Google Gen AI SDK (`@google/genai`) və brauzerin `localStorage` yaddaşı.

### Yerli işə salınma

Node.js 24 və Bun quraşdırılmış olmalıdır. Layihəni klonlayın və asılılıqları `bun.lock` faylına uyğun quraşdırın.

```bash
git clone https://github.com/namazovasenem/A-ll-test.git
cd A-ll-test
bun install --frozen-lockfile
npm start
```

Brauzerdə [http://localhost:3000](http://localhost:3000) ünvanını açın. İlk sınaq üçün **Sual Bankı** bölməsindən bir neçə sual seçin, testi tamamlayın və **Nəticələr** bölməsində cəhdə baxın.

Gemini rejimini sınamaq üçün layihənin kök qovluğunda `.env` faylı yaradın, aşağıdakı nümunəyə uyğun öz açarınızı daxil edin və serveri yenidən başladın. Açarı Git-ə əlavə etməyin. [Google AI Studio-da API açarı yaradın](https://aistudio.google.com/apikey).

```dotenv
GEMINI_API_KEY=your_gemini_api_key
```

`npm run build` interfeysin fayllarını `dist/` qovluğuna yığır. Yığılmış interfeysi Express və API ilə birlikdə işə salmaq üçün `.env` faylında və ya terminal mühitində `NODE_ENV=production` təyin edin, sonra `npm start` əmrini icra edin.

### Google ilə giriş

Firebase konsolunda veb tətbiqi qeydiyyatdan keçirin, **Authentication → Sign-in method** bölməsində **Google** girişini aktivləşdirin və **Settings → Authorized domains** siyahısına saytın domenini əlavə edin. Yerli sınaq üçün `localhost` domenini də əlavə edin. [Firebase təlimatı](https://firebase.google.com/docs/auth/web/google-signin)

Veb tətbiqin `apiKey`, `authDomain`, `projectId` və `appId` dəyərlərini [.env.example](.env.example) faylındakı müvafiq `VITE_FIREBASE_*` dəyişənlərinə uyğun olaraq yerli `.env` faylına və ya hostinqin yığım mühitinə əlavə edin. Bu dəyişənlər yığım zamanı oxunur. Dəyişiklikdən sonra saytı yenidən yığın və yayımlayın.

Konfiqurasiya tamamlandıqda naviqasiyadakı **Giriş** bölməsi Google ilə daxil olmağı təklif edir. Qonaq kimi məşq etmək və profildə adı dəyişmək mümkündür. Hər Google hesabının nəticələri həmin brauzerdə qonaq nəticələrindən ayrı saxlanılır.

### 27 noyabr 2026 tarixli dəyişikliklər (UTC)

- [`5ded10a`](https://github.com/namazovasenem/A-ll-test/commit/5ded10a239686a7ddd7d01f595142d773c131c50) ilkin Google AI Studio şablon sənədini əlavə etdi.
- [`afbd3eb`](https://github.com/namazovasenem/A-ll-test/commit/afbd3ebfa3cbb5afd2ba45c53d6f43179666f48f) şablon sənədini sildi və cari prototipin interfeysini, nümunə məlumatlarını, test və qiymətləndirmə axınını, brauzer yaddaşını və Gemini server inteqrasiyasını əlavə etdi.

## English

**Ağıllı Test** is a prototype mathematics practice app for students in grades 5–11, with an Azerbaijani-language interface. It helps students check their understanding of algebra, geometry, statistics, and numbers, review explanations, and identify topics that need more practice. It is designed for independent study, lesson reinforcement, and exam preparation.

### Verified features

| Feature | What the current version supports |
| --- | --- |
| Ready-made tests | 10 sample test sets across grades 5–11, with grade and category filters and text search. Tests shown as teacher assignments are preloaded samples. |
| Question bank | 48 built-in questions with grade, topic, difficulty, and source filters. Students can answer questions individually, reveal explanations, and start a test from selected questions. Some questions include diagrams and graphs. |
| Custom test creation | The app suggests questions from the bank, giving preference to the selected grade and topic. Students can prioritize weaker topics based on past results, review the questions, and save the test or start it immediately. |
| Test taking and scoring | Single-answer multiple-choice tests with a countdown, question flagging, and automatic submission when time expires. Completing a test shows the score, percentage correct, and explanations for each question. |
| Results and profile | Attempt history, accuracy by topic, test retakes, and a practice suggestion for the weakest topic. Students can edit their name, grade, and daily test goal. The app stores the profile, tests, and results in that browser’s `localStorage`. |

### Gemini integration

The code includes a server-side Gemini integration designed to generate Azerbaijani mathematics questions with four answer options and short solution explanations. Requests use the grade, topic, optional subtopic, difficulty, and question count. Generation requires a valid `GEMINI_API_KEY` and server access to the Google Gemini API. Built-in tests, question-bank test creation, and scoring are available without an API key. Use the Vercel demo to explore the interface and the local Express server to try Gemini generation.

### Technology stack

- **Interface** — React, TypeScript, and Tailwind CSS, with Lucide React for icons and Motion for animations.
- **Server and tooling** — Node.js, Express, Vite, `tsx`, and `dotenv`. Dependencies are pinned in `bun.lock`.
- **Question generation and data storage** — Google Gen AI SDK (`@google/genai`) and browser `localStorage`.

### Run locally

Install Node.js 24 and Bun. Clone the project and install dependencies using the checked-in `bun.lock` file.

```bash
git clone https://github.com/namazovasenem/A-ll-test.git
cd A-ll-test
bun install --frozen-lockfile
npm start
```

Open [http://localhost:3000](http://localhost:3000) in your browser. To try the main flow, select a few questions in **Sual Bankı** (Question Bank), finish the test, and review your attempt in **Nəticələr** (Results).

To try Gemini generation, create a `.env` file in the project root, add your own key as shown below, and restart the server. Keep the key out of Git. [Create an API key in Google AI Studio](https://aistudio.google.com/apikey).

```dotenv
GEMINI_API_KEY=your_gemini_api_key
```

`npm run build` writes the interface files to `dist/`. To serve the built interface with Express and the API, set `NODE_ENV=production` in `.env` or in your shell environment, then run `npm start`.

### Google sign-in

Register a web app in Firebase, enable **Google** under **Authentication → Sign-in method**, then add the site hostname under **Settings → Authorized domains**. Add `localhost` for local testing. [Firebase guide](https://firebase.google.com/docs/auth/web/google-signin)

Set the web app's `apiKey`, `authDomain`, `projectId`, and `appId` in the corresponding `VITE_FIREBASE_*` variables from [.env.example](.env.example). Use the local `.env` file or the hosting provider's build environment. Rebuild and redeploy after changing those values.

Once configured, the **Giriş** (Sign in) tab offers Google sign-in. Students can also practice as guests and edit their profile name. Each Google account's results are stored separately from guest results in that browser.

### Changes on 27 November 2026 (UTC)

- [`5ded10a`](https://github.com/namazovasenem/A-ll-test/commit/5ded10a239686a7ddd7d01f595142d773c131c50) added the initial Google AI Studio template document.
- [`afbd3eb`](https://github.com/namazovasenem/A-ll-test/commit/afbd3ebfa3cbb5afd2ba45c53d6f43179666f48f) removed the template document and introduced the current prototype’s interface, sample data, test and scoring flows, browser storage, and server-side Gemini integration.

**Müəllif / Author** · [Sənəm Namazova / Sanam Namazova](https://github.com/namazovasenem)
