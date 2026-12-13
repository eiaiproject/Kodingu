const CACHE = 'kodingu-v84';
const CACHE_BODY_TIMEOUT = 5000;
const CACHE_FETCH_TIMEOUT = 15000;
const NETWORK_HEADER_TIMEOUT = 8000;
const MIGRATION_BUDGET = 30000;
const MAX_RUNTIME_ENTRIES = 192;
const MAX_RUNTIME_RESERVED_BYTES = 192 * 1024 * 1024;
const CACHE_BATCH_SIZE = 6;

const SHELL = [
  'index.html',
  'catalog.html',
  'course.html',
  'course-html.html',
  'course-css.html',
  'course-js.html',
  'lesson.html',
  'practice.html',
  'challenge.html',
  'projects.html',
  'project.html',
  'progress.html',
  'privacy.html',
  'certificate.html',
  'guides/your-own-website.html',
  'offline.html',
  '404.html',
  'favicon.svg',
  'assets/css/base.css',
  'assets/css/fonts.css',
  'assets/css/app.css',
  'assets/css/static.css',
  'assets/fonts/ibm-plex-mono-400.woff2',
  'assets/fonts/ibm-plex-mono-500.woff2',
  'assets/fonts/public-sans.woff2',
  'assets/fonts/shippori-mincho-500.woff2',
  'assets/fonts/shippori-mincho-600.woff2',
  'assets/js/core/app.js',
  'assets/js/core/chrome.js',
  'assets/js/core/diagram.js',
  'assets/js/core/html.js',
  'assets/js/core/inert-document.js',
  'assets/js/core/offline.js',
  'assets/js/core/preview.js',
  'assets/js/core/seo.js',
  'assets/js/core/storage.js',
  'assets/js/pages/catalog.js',
  'assets/js/pages/certificate.js',
  'assets/js/pages/challenge.js',
  'assets/js/pages/course.js',
  'assets/js/data/course-index.js',
  'assets/js/data/quiz-feedback.js',
  'assets/js/data/lesson-reviews.json',
  'assets/js/data/data-challenges.js',
  'assets/js/data/data-helpers.js',
  'assets/js/data/data-projects.js',
  'assets/js/pages/home.js',
  'assets/js/core/icons.js',
  'assets/js/editor/js-runner.js',
  'assets/js/editor/preflight-frame.js',
  'assets/js/editor/preflight-worker.js',
  'assets/js/pages/lesson.js',
  'assets/js/pages/not-found.js',
  'assets/js/pages/offline.js',
  'assets/js/pages/practice.js',
  'assets/js/pages/progress.js',
  'assets/js/pages/project.js',
  'assets/js/pages/projects.js',
  'assets/js/editor/runner-frame.js',
  'assets/js/core/theme-init.js',
  'assets/js/editor/lesson-media.js',
  'assets/js/editor/editor-history.js',
  'assets/js/editor/workspace.js'
];

// SHA-256 fingerprints detect deployment skew in cached resources.
// Regenerate with scripts/verify-offline-release.mjs --write after edits.
const RELEASE_HASHES = {
  "404.html": "f5fc928b2dbe9863f6729662ad13bfc5ad82337ce5cb45b2e229f7cd6c64ec67",
  "assets/css/app.css": "1873b9527544939312457ebde6be65f1719ee809b459617db3c3927968b1fc7a",
  "assets/css/base.css": "8ced3c5fe6b80a2d693233607a40b2b31ab24e0a30cece2d5540d6bc38c7c5cf",
  "assets/css/fonts.css": "ddbaa731854ae1ef7ae4ccf75e2d81af31a3a13c2021ae2b3bc4c9632dbee2c8",
  "assets/css/static.css": "e9d84ce6a7562c7adeea972c590650f8306d22fbb77e769bc8d07a1dafb13361",
  "assets/fonts/ibm-plex-mono-400.woff2": "c36f509c0a8f9f85f29cb44bc8701d8a9e0b14c499e77a884f789ead7093a7ac",
  "assets/fonts/ibm-plex-mono-500.woff2": "a76f53ca6612e7b3828eec2311098675b7f9849ae4169a8bcef6302aec02a6c0",
  "assets/fonts/public-sans.woff2": "c1b6da516e0062e9c2f341b3a51dd2d621d946da72f06c6cfe05fd9d2dd8622d",
  "assets/fonts/shippori-mincho-500.woff2": "7e2b2f7dffbc18bebdd739c1d580243b892447465cd33627d7510f8ef50ae962",
  "assets/fonts/shippori-mincho-600.woff2": "766aefd5a6e44e59467dedfa0b000a088576ba03c861f05bfa329bc1ff651828",
  "assets/js/core/app.js": "7bfabcba41d6aa5941bebf975a92276275e5dbb5213c4f83e3d8888c53ce31dd",
  "assets/js/core/chrome.js": "f5beed644b21bf1a726f69067ac7ce187e17d0301b4dd55ba3d8cb09036bda14",
  "assets/js/core/diagram.js": "5b319839f97e406b4968c904e4d73c8f1d6c4e812d917b4ccd9a0879161e4ca8",
  "assets/js/core/html.js": "a159708b5ace0f0e5be8cfb6e3629ade0349df84ba2ce1b0bcb4437ba17aa4de",
  "assets/js/core/icons.js": "a1fa5abb19597a9555650bc8dd217f7e01f0679dbf3fe99cfb437239b227fdf0",
  "assets/js/core/inert-document.js": "bde419ad37594bcf43009de1b37de9f965cfae691a34bae4dfd2aa3e36aa8087",
  "assets/js/core/offline.js": "403cde4ef14b1e6e23aef1275d08de3ea3a5a15dbb8395e429058e47de7d106a",
  "assets/js/core/preview.js": "f0f9e5c1dadd3dd26e386d04b378dc9ca65056e41c5c9f38427932060e9acefd",
  "assets/js/core/seo.js": "dea25ada254a516652df9603b1ca8f963317ab92bf1c72cdaea1c24941baede8",
  "assets/js/core/storage.js": "73df2ef08bbe1b2e7ebb1a8b3bc393e7b8b329e2c4c6662cc2bb070c160023a0",
  "assets/js/core/theme-init.js": "a10de69d528c38df0249fc630f79d6aea88072977cf4d015267e4247fd1031ac",
  "assets/js/data/course-index.js": "fc75d9fb87637b9ae44e63b21f24791514f4617b1a00841e45c29054cbd6befb",
  "assets/js/data/data-challenges.js": "16ae0a6467c7b977f5941641714e18ca0eef23504789145dd187ab9ebdf2effb",
  "assets/js/data/data-helpers.js": "54813544999f779a476f2631988f20d8ccbf05d2b9e4fff231efcdfe42b98aa3",
  "assets/js/data/data-projects.js": "42c319a291588a74678203729719250a2d16ce1cdee394ae4da22488308c4c34",
  "assets/js/data/lesson-reviews.json": "87fc337e0b5c46364f1aed336dd243b203720c2f9a16742004fd78d056d9ccb5",
  "assets/js/data/lessons/css-01.js": "b385461c3822e0e7b21e020177886ae61ecd8cf3165364f0dd158be959e1c740",
  "assets/js/data/lessons/css-02.js": "ef15c5b1b7a44d0331614dc8e460fea3f29dd9b2cdc00eb225ab2fa4ba35fbd1",
  "assets/js/data/lessons/css-03.js": "6629400a04da59e95d91c4225fc11c3ea8cf3a5879bf33e94c43a0eadb86df82",
  "assets/js/data/lessons/css-04.js": "58df019bddb78f970874d3c3234beb018c253a58b6fa42891cd6a9d7fbe64189",
  "assets/js/data/lessons/css-05.js": "ef6232e55189279bdea8db2fef8738101aace8a5430117d228ba45a77281a54e",
  "assets/js/data/lessons/css-06.js": "b95a3b061595e337a92dc444539f74004fe01f051d76cbd2254fcf1a66ddba37",
  "assets/js/data/lessons/css-07.js": "3c07cf0c77dc0f240b6dac1270e7b5405cb95647c7dee801ad836173f38b5673",
  "assets/js/data/lessons/css-08.js": "e188b4c9c9095f14af25379088e95b4cf7862779721b2f48d4cfb992f64307cd",
  "assets/js/data/lessons/css-09.js": "30fbdd1111ccf1deb2f80af127987d4738d417b3bbb447e0b3f7fa27dcdd77d4",
  "assets/js/data/lessons/css-10.js": "0d9976cf95408145a269d28a2c0fefae90e25c9b3be23203f360cd21f1532b2c",
  "assets/js/data/lessons/css-11.js": "2b0eaa63797946c9fc33d57f1176bc8961c62d583a7d9bf63ac33f2c22e5cb80",
  "assets/js/data/lessons/css-12.js": "d4c1f020831bbce131610cd77f76bf9bcf50f0a6e0dc05cf92ce794922501b29",
  "assets/js/data/lessons/css-13.js": "0852258d6781ec300833ad411c83a00e9d2cedb78986e3a0d79bba78816a2f92",
  "assets/js/data/lessons/css-14.js": "659426ec20be2f07842f515ee01e8a439d19e1032eabf9e54816e896f8d11ffa",
  "assets/js/data/lessons/css-15.js": "ac12a66aa12d5b0d09cc408e88b99d52dec962ee843b89722d53ce9fc2e4268a",
  "assets/js/data/lessons/css-16.js": "040d67321ed42f774e0534120742e58ee38ddc0794558140db26123f0a55a3ab",
  "assets/js/data/lessons/css-17.js": "12cc57d46488f93ce3129cffa2bfff0bc6cbbabb1152dbbeb161520f9ffd51ea",
  "assets/js/data/lessons/css-18.js": "bd806d178609e50476d6035084baf4024301ef04ce7353c04ac8463069166d56",
  "assets/js/data/lessons/css-19.js": "6e37e8da3b8f226ef58780d9abca011411cd1a67b2f2bcd21300b5f32bf90a51",
  "assets/js/data/lessons/html-01.js": "a8cf68008c5d6872663a2f668d7f15bf3ff827107361d56de68f258caab0f09f",
  "assets/js/data/lessons/html-02.js": "2097e08f8a79c3bac2219bffbb3a4ba2ec9b823c0f3f1f0976c91bf80398da5a",
  "assets/js/data/lessons/html-03.js": "32efc57881f381a9053e6b958ba5e16f95f45b64f8f49cc381e7c6e5d33b89f6",
  "assets/js/data/lessons/html-04.js": "0b291e50d015f3764cb5e3a7018765dc3b5e02acf0807fae7806edb94279061f",
  "assets/js/data/lessons/html-05.js": "89f0871799b331acd21b9bda81dbbe6de217fc109508dd990f7d20d5bf7191ed",
  "assets/js/data/lessons/html-06.js": "23e40f803ff64f135a3b24ff392d473eefe37c2774e90b14736c876dc3289864",
  "assets/js/data/lessons/html-07.js": "b7837de4c47431c3802185f07b058516d41ec211966bdbcd1f8f7aa137783e7d",
  "assets/js/data/lessons/html-08.js": "f2e8065c39fe5d7472340258e0836055323dff491d1b67931e83a77203a6be9c",
  "assets/js/data/lessons/html-09.js": "5d8b36b1659558650d98334549e2acfdf8c70fcaeea9eb2bab5bb116053c9fc9",
  "assets/js/data/lessons/html-10.js": "f34714c8e36d20e34500318f1df22083879d3ded08e76e4302fb10c239861d5a",
  "assets/js/data/lessons/html-11.js": "a18013804c37bf221bf6e7684a6902331e30b59136578968715d66cdfb119351",
  "assets/js/data/lessons/html-12.js": "a1d564c159e24f7a3aea23f36b65c09908abd4654bd5127b0f955f01d6a81ac3",
  "assets/js/data/lessons/html-13.js": "9ff9c5f93b4552527181b2f075d736b9e01c1592bcc3d400d31be924b5f86b69",
  "assets/js/data/lessons/html-14.js": "2ced11abb895d016c630c4b22e249813fb94601fbdbc9e1d16475141b3820517",
  "assets/js/data/lessons/html-15.js": "bfa21ffcf4046ecccddeb48de1085e273c08ac9af17c1b5b7175c790f5875d9b",
  "assets/js/data/lessons/html-16.js": "ccc34697322b9205a72d3a05b88f5641083ea1b1353ae4efd2805b384b1a7b6d",
  "assets/js/data/lessons/html-17.js": "c401ba1098d262937d6663a0cf18a3220e1c6b72b6e54515982fe9ebe147ef5b",
  "assets/js/data/lessons/html-18.js": "f7b8fc8ac3c03feea3f924d401720862af3a0157d2172b059367f4559d040866",
  "assets/js/data/lessons/html-19.js": "fc028d06acfe3d9be4d83ae11296b975e6a37347eac5e96fe9273160906a2493",
  "assets/js/data/lessons/html-20.js": "7109bfc7aedf72ae02bb244966762a609fafe6248a51bb74d44ce5d3ec24bd6b",
  "assets/js/data/lessons/html-21.js": "8876d4bcfc5e2fe9c92b3c74e86a4c24670d59f74f4db9dca20842e1b5aca818",
  "assets/js/data/lessons/html-22.js": "cdac8bf240cc95dd4b09a5de95fdbbe0113358165a63f1d78e221c14411657d2",
  "assets/js/data/lessons/html-23.js": "4f405955260ed2dd634d4197e9bc54b875a4453541231f40471abdc740f98495",
  "assets/js/data/lessons/html-24.js": "8ae856861b7e6b8ba03c9e49ae266110f7c7008e48663024da5c0e330ef7cdf3",
  "assets/js/data/lessons/html-25.js": "dc1431df63f6ce59c84b7e8c8e4add7c1f22ddd2ec676701b7660b4d645e5390",
  "assets/js/data/lessons/html-26.js": "cf520c65291efc46d604837ebf463b161a3ec40274fc39982984dd3ba15a8bfc",
  "assets/js/data/lessons/html-27.js": "2395586a3a91733845e0484a72e1731676a1988b43264206fcdc2d14d26fa4ce",
  "assets/js/data/lessons/html-28.js": "d75db0ce86bbfbaaa504c81211432434a1c3bf253f530591696c4d1582bb0a2d",
  "assets/js/data/lessons/html-29.js": "09b20a2586c5395e68a9f6e217ab427e6bf434d9786a78c70de1defd5cc1ee50",
  "assets/js/data/lessons/html-30.js": "91459b8bc53001675bcfeba5c6f7034d088540653647b5461bdd7648ef10f559",
  "assets/js/data/lessons/html-31.js": "a517bfdd4219b0c119f61f92eb438e7001d7b14f43a9c95804d804b1c9a0f4c9",
  "assets/js/data/lessons/html-32.js": "4867e75fd95c50d79264c5e6e175b8a66c273bea423e68f4010101d28b2a9909",
  "assets/js/data/lessons/js-01.js": "e3ba93de172b53a592abc7e4e3dba840a1f43bfb035cc18465cbab75eeebfb60",
  "assets/js/data/lessons/js-02.js": "6cda0fe31aa787df1996ef72b80fc8253b8558c6b561a327d694bc8768611f40",
  "assets/js/data/lessons/js-03.js": "2d535dc63f0b48197732e7bda1202fe82dbd45b8c4b763564430296e2ec1851c",
  "assets/js/data/lessons/js-04.js": "df1ce63567a6c48245f5c7a5d373339e7a8e791f90590775038d30aed8e16c16",
  "assets/js/data/lessons/js-05.js": "4aa8116bc5d8e2756a49aecf505882ccbc122bfa209c0d49c6f10501b7a2475c",
  "assets/js/data/lessons/js-06.js": "c2c5bd6efe19fc4cb5faa434a347223d0c2ffd567840358433aa4876d7bfcbfb",
  "assets/js/data/lessons/js-07.js": "eac26d7b4301cafc878dc851787f9becab62425001d86d362881aaa8ae63d01f",
  "assets/js/data/lessons/js-08.js": "e330160fcad7b0cf3eafb148ffd85fc9773898b5abe489a5227ec60891b6ea88",
  "assets/js/data/lessons/js-09.js": "958a65ef49bcd19e017f41b5e8584c816d8ea2873d88a152d369bf9c51993b70",
  "assets/js/data/lessons/js-10.js": "96e23c92ab17cb12b0d8b752c003cb03148715e057b8fb78b9fed5c6139d5cdb",
  "assets/js/data/lessons/js-11.js": "e9dd6f2c8bd38f66bdd40e8e6cbb3937ec513ea82957c0ebc53e001400486861",
  "assets/js/data/lessons/js-12.js": "9bf0f16fb3e86981c02290ab725a0159b05554784b3f6cbfc8ce963bfcbf6098",
  "assets/js/data/lessons/js-13.js": "c73235d04ca9486a4817a7755f6161dcbcf501720a4042556fbdcba194e9eed4",
  "assets/js/data/lessons/js-14.js": "63fc349158b8cc953ed6317f5c96ffc2d74af541259bbc47902e3e8546b31b2d",
  "assets/js/data/lessons/js-15.js": "4292701e824a18566b968e20d46212f9e89cda165d489c30d1cb50760b69aff1",
  "assets/js/data/lessons/js-16.js": "9aaeb1ff20703feb2521108180ea1a9f46a37b8fa3a11fb05230478e523535a8",
  "assets/js/data/lessons/js-17.js": "0ccd3e4bc2ad6e1825642a86ae0b2365a517b09af8608b5f0d4ac1af2d9214e2",
  "assets/js/data/lessons/js-18.js": "e21d550ce9e218a3760955dd7a600c01c2a6351473c0985232f3c1d35284c35a",
  "assets/js/data/lessons/js-19.js": "a1af103af74cd58bb34253ebce96f3a428e5be2ce46a34a76fd37f780da67a32",
  "assets/js/data/quiz-feedback.js": "ef4219a936b07b8458a7cffb3640be3764396e1ad82d18f6225e5ce5b2585811",
  "assets/js/editor/editor-history.js": "28cc1fc563d01c74a6294f0e1b4c749c0b592a526ac4c71356fd2b626dbbd5d2",
  "assets/js/editor/js-runner.js": "041c6801f0ba2a5eaf23ea29cb4c47720e61beb34468722753b618550721f108",
  "assets/js/editor/lesson-media.js": "7b6673aa4aa532a2294a82bec16a421131867be9ab9ea65f9197603a2776297b",
  "assets/js/editor/preflight-frame.js": "1f3b3148d5124c84fe894c834af89cc3153df4c75e977e79ca87eb84980dd63a",
  "assets/js/editor/preflight-worker.js": "cf238567a33715a60eb97640f5663000e720a78181be4dd3fde2b99207f9be9a",
  "assets/js/editor/runner-frame.js": "2705c5ddae537e634c34d4a003155b41efa460936399592807c10fac8dc11147",
  "assets/js/editor/workspace.js": "2f6fe6e1271f2d748b9fe949dde88906941f499058d9f5a19e53382377154383",
  "assets/js/pages/catalog.js": "ab36f4e33142f2403d1f8016945c741d07d3ed906b0cc7f67a7f74c8d4457548",
  "assets/js/pages/certificate.js": "2826f1a1c70c4ddf3d4bed61346a160e7abf2b632236e6030cee22829f2ce390",
  "assets/js/pages/challenge.js": "c96bd9f4e675e235c8f66f92bc687d184feecc12f7d8542904e1e8274e14eb6d",
  "assets/js/pages/course.js": "9fded1a03002440dfb43376b434a3a415c76b7f18412780976a49407050795c7",
  "assets/js/pages/home.js": "23ad1e91e9a6fec8c5c603f5ac40a99acb05c3309d6ed7ae55defb82e8c110e9",
  "assets/js/pages/lesson.js": "40de9e7349ec537c90dd9c05058c99e0722d842d7b759840459c67f11fea0f5a",
  "assets/js/pages/not-found.js": "d2ea65cd5b3b3b2eba24382f79185856aa7db24259e951726e351de39204a7cb",
  "assets/js/pages/offline.js": "7d1689bffeb4152b652db39b66070b4dafefa77655091b89fecc1607243867c0",
  "assets/js/pages/practice.js": "62fd13de6f40021606f1d05a81703d58dd71612874581649fc07c76885dd7b30",
  "assets/js/pages/progress.js": "7c469b3b73c709ce47a0d9a904324279c848e108f013505d6b56efb53e8743da",
  "assets/js/pages/project.js": "8d34d3550b7d29e86d6992e19ebfbbd68a7518937170b636a258f083761d3747",
  "assets/js/pages/projects.js": "5e984043c9a97c9a654c6082bf4b696541bd823e5a3b89bc65b01a3cde7d12c9",
  "catalog.html": "c14a7dbe959d9f4e942cccdcf7b9b0ecb4073e135039fc640d28ddf3251c63ca",
  "certificate.html": "f0112905dddc9854dc34101dfe9aedbdec9a2b2ca59c4b5b39f24dd2a72563f4",
  "challenge.html": "fa9cbb056fa1d5696789e6ef64cfdeaae08bad29050a768b7bb17b3fcf2422f6",
  "course-css.html": "4c9bc12ad6e42bad86286af734ba62bccf04cc66fc50d320e0d0bb5edf55b01d",
  "course-html.html": "c0f4f24a90cdba7d83f2c131a568e0ad24b062957a5fa6f0586fd9d2b4829d31",
  "course-js.html": "ff37f07eba73d65baf0cde692a30081c51025894580b38a247190589c1b63915",
  "course.html": "5e4b427c2465ec31535a277f6b7cdebc3b8c0253f9aee4bfc5081acc35d5a6ca",
  "favicon.svg": "bdbf64f66073ee43370c67ae08f92b5a6a7264d5ac8318c9c8f8af2b3214f783",
  "guides/your-own-website.html": "e1521f84d5d2d0f267f7edbd9ec6e02efdfef73a8623349532857d6937841673",
  "index.html": "cc9a388cd31a20ee526623b86f588cca3d480ad621d9146ae65d4fef0caa64ce",
  "lesson.html": "c07e1f7bf2c47e111098820fcf7b074c84b2ea3122b414587579d8a4ee67fd80",
  "lessons/css-01.html": "199f0d72b2bbfda1c4697b73cb357aea7418050aa0b26ab0288f13ed12d53c3b",
  "lessons/css-02.html": "d416873d35dd9a2318d7479d04bf50c724471e0e0701d1dd5a500fb16a3e2199",
  "lessons/css-03.html": "43c5e608987a00454831f059e0242c154c2700fd7ec71d08c64586d7437b5293",
  "lessons/css-04.html": "57afd699d76e20f1b48db3ff26be9a4a181ed524f08ba1da29a49a4f258811a5",
  "lessons/css-05.html": "dd14773e7a436b0043a9143817fecd5a208d0e089bcf686b6408da549014a1c3",
  "lessons/css-06.html": "29424be1f86418fa5819759aace92de00e6c215eef4f0519056c0876c987d94e",
  "lessons/css-07.html": "b151750d139172621e4a172c459318db8986f2d413bced4906326bc44de1dc91",
  "lessons/css-08.html": "1afd3eb92dece25013d0c2756f5f6edcfacdf24ccc490c920bcf313b92993086",
  "lessons/css-09.html": "a502d1b7b48d0817b91419472fdf3342d2962aca5c32332877cdee2db37c0748",
  "lessons/css-10.html": "cc9bba49c0404a604d2ef4c69d7a041d924390c809e83c4ad0d392d85d2947c3",
  "lessons/css-11.html": "e7c1dac95898125661610be81c1a34ad2a0460526c8dba37fd2dd4524ba60ad3",
  "lessons/css-12.html": "81cb471ef686d4d2aea6f4bb9b04e03b022280725196ac6c435711dc21469cab",
  "lessons/css-13.html": "435b934857ae7a459dba7976d7cc42572e9ee93203f7913e5ebd4db4c2af6bc1",
  "lessons/css-14.html": "2b3b337393608ce7b0ebe651e7491f739c02552ef3a87426b7d5bdac7d215c53",
  "lessons/css-15.html": "4fa7e215ded80f0668e2adef4331ead79c2196f0f2a42e3e731f9a0b3be0ada2",
  "lessons/css-16.html": "ee2ea753534741135dd9af0db1eeed7435e358a16c50455c372b22d5ea8e7b88",
  "lessons/css-17.html": "dda800cb5185d1e7e17343946551a63b9e13a498f48734f26f4b1a1679b0e3f7",
  "lessons/css-18.html": "ba8f5a23824b0fe752a9789cbc67daa5d5264193bdc5414595114a657e6fbc98",
  "lessons/css-19.html": "f99a47ae14b39ba9cecf223c44129304a517fa0e36446d506801a6c29f7dee31",
  "lessons/html-01.html": "062482f398b8724a4b9d94ce0c7c0edb03242acb2b774e30b526e3dfde9319c4",
  "lessons/html-02.html": "8f4536c5336fbcb84a5f991db3c62bbb6010a086f771b827a120d68054a4addb",
  "lessons/html-03.html": "45e03bab5fdf9553443f37377d9b07f6812517b6c6e19d11adc629a3f4bfaba4",
  "lessons/html-04.html": "682fc202b2a10c6a965d4bf17e98cbf74fb392a529852192454547a518f66e92",
  "lessons/html-05.html": "52c0bfe190b35e621ea034b25491b8a70ad587b21a9832dabf95748001201cce",
  "lessons/html-06.html": "6ff75502eeb3821fe14def5bf8fa4004a8e01b7fe51194c4cac49e0e58706738",
  "lessons/html-07.html": "67f846f91b4e3f8222adfea6f52698a8a2104613db7d03256d7a5a2a1302ce61",
  "lessons/html-08.html": "0d6a7cce898cffbc9e1f67ad51531738751c7dad7a827121cb7b7243af0a385f",
  "lessons/html-09.html": "22a7d1411d84dfbf5cb111fc6fbc645c0b24dc697a1ad9b72a76737ca7de2cf6",
  "lessons/html-10.html": "3cc7e818e0aea71c8234f34cb83946e4440bb014811452bfd940c4264fe1168b",
  "lessons/html-11.html": "f6a3befc64be2689154b2e3c3e29b6993d384d21fd8a25d6c9cf4864565649cd",
  "lessons/html-12.html": "1f0384e98275c2f60486b74d8edb6db03b8dcc769c58827eec1b44e094009226",
  "lessons/html-13.html": "4d66ccb371c0a67a1e3a91f58541d315c7de356097e54046ea88fe8d27065248",
  "lessons/html-14.html": "9318bd500b1a79ab2fc9d58a10833dc80bad8b9603d118d121f26f06d295b2ca",
  "lessons/html-15.html": "8931590334851371faeb275549a4d919de3af8049160af3eb6acf07e24663ecc",
  "lessons/html-16.html": "5e70cdab76ec8974714295d5e32ec2abbb4cc9e777c805b38bb7d99360bf92b0",
  "lessons/html-17.html": "5c605a6937969ebfc5b91f6ce3404d5d1ea03c0da9755f393178dd4ea2e4a21f",
  "lessons/html-18.html": "1ceeb3eb6f634601690353684612f7a5de390e6a3bd52a498cf8a81dbd42b5d4",
  "lessons/html-19.html": "c2d5aef51720a735ccec791cfa03d6546b1d80a5e95421104d99ebc665d751e6",
  "lessons/html-20.html": "8eaac0201faa8bbc3186b35075db779e2fd668cfff2b178453cdb36bfa43db9d",
  "lessons/html-21.html": "fcff410a4e0662f5230e3f242a59615ff882df0532f541d7b8e3f5c73d225fef",
  "lessons/html-22.html": "88e96d7ea756cbd093edc392f4d27ba206945d19ffb8a060be717634965f2bc3",
  "lessons/html-23.html": "3f14e4933858c3b1a1861f0a2cf7f5c920afccccf05f320602de2a9c07a8c970",
  "lessons/html-24.html": "4a431670250d965642e51ade5a26edd2edd307cfa23f006feadb89ee35e49908",
  "lessons/html-25.html": "477b1e1c56c5b32551670fe55a198c10d06221108d5c887a9db023c8cac9d665",
  "lessons/html-26.html": "1033fd82cba057929b31bd0d917a2b56828b9e13d36b587d830de3e5c2bb9d5b",
  "lessons/html-27.html": "178f0cf20ab938473c8145d0acdde0b58bfb0467f097d4381305637bc3c4db3a",
  "lessons/html-28.html": "4ba2547c73c86f03e006f51e51f13af0fc94a34edc6950926119d88e4da2716f",
  "lessons/html-29.html": "d7b96576e48f9358a5efbaa34aaec7e215aadb038ae72ac4e31a467b210b6362",
  "lessons/html-30.html": "58df067c479aa742ed48b683bc9fdc80c386bdd025573028856c10f279c74f7b",
  "lessons/html-31.html": "23ec84d7a541e6ce5bfbb6af7175de19fc9d0ed37eba311787e136db68f3e2e1",
  "lessons/html-32.html": "e30fe3632580cf5ab252786ac6d73be0f0f751238df8753563a934505ec28f42",
  "lessons/js-01.html": "16bc5f548ce638e2c456ddcaabd8b8707f48c32391319fe260a08cea9cf9a16d",
  "lessons/js-02.html": "7ed7e0770ede01498b665ea7e144cc80ed9a32b3269eacac206a931155454342",
  "lessons/js-03.html": "ced17d5f174671cbcae248c6336229369b026101da7b20b008f7698d9673a864",
  "lessons/js-04.html": "cf1b3aa283dff89145a01f1f403152d8404fc4bdc11bf9a100cadc655047a604",
  "lessons/js-05.html": "5b28f4e08b6929480b2317285eb123e162c9947d89a6a83fc64d29be622effc7",
  "lessons/js-06.html": "3c1a93df861dc191a50e874c7ccdd7125b36e92fdcb06a7f67d9e766e6134da6",
  "lessons/js-07.html": "f799a5f7a72dfd9ac3dedf9fc8d919d6a3942c8a9e47949017b07f180f041aec",
  "lessons/js-08.html": "1cce66ed487e8d501d31e4fe0505f89f5607cc3f663e3e7244a075435c8c1a9a",
  "lessons/js-09.html": "9aaba02ce9eb0eb26fee5eacc4420cf1364f4e811460402dd9e975708f42a947",
  "lessons/js-10.html": "fa2e1d87a6662981e7bd5aeb376bf4186e42878054b3b04927c4b8eb6b9f32ad",
  "lessons/js-11.html": "0afa23d218d5082f6afe47de7a252dda85861dda022f19737f636200cd8a3604",
  "lessons/js-12.html": "db1a5c0456417449ee72a0c3523f1a0b153eeb9f61359653042ac12037ff24e3",
  "lessons/js-13.html": "1e82c6100067d284f734d360b206bbcbc02717ad7e2a024a475c46b9bfc76709",
  "lessons/js-14.html": "568e4f88d1f21638135937f862c359f31ecc9ec6e25abab3e1178768f7c3abab",
  "lessons/js-15.html": "2eb8935b17b407e6e5d42f0fa15557d12d42509f0bc62b97cb2e4ad4867faec3",
  "lessons/js-16.html": "a55f3263dc915f40316aab531137fca52cd0d0ea3e8f8c26ea2976059ee9db7b",
  "lessons/js-17.html": "5f5d7d484193285e2ada671e2b104bf913639d04782461a7fe1dbcf16ef6bdad",
  "lessons/js-18.html": "f68351420be2bf68243a249fb740e72a40a4d7ffdab6527d1be4183ad18ab595",
  "lessons/js-19.html": "2c62f54a50a539d82922101133d656198d033821d580f457344c0d95559ca6d9",
  "notes/field-notes.html": "f91b930d7228f4957399bf294da9b329f8dfcc4136a3d280a979d365fd2e9409",
  "offline.html": "6a6434ea1de7b1a05028934377d5f52975f75f2e44f6cfbd1dfc02af22088e55",
  "practice.html": "40e8db90089c2665f4c455f3e8cf890c4c491b1dbdd15de3ccc7ae33c42f1fb2",
  "privacy.html": "54e6388bb613a4af2e7005fc3cb2b10e0f09f35885f521f0927749f835c0ad54",
  "progress.html": "1f8c92359e2a22f1c00f2f2ab06ead286b363cd831621ea068893c3968267745",
  "project.html": "759509bb30bff54497e5fa24303eee6a8d08afb201c2bfdcbb0523df50432159",
  "projects.html": "245195689debe441ccfdd1d18539084d27b01e10eb8b3166e50dec11f60416a7"
};

async function openCache() {
  try {
    return await caches.open(CACHE);
  } catch (error) {
    console.warn('Kodingu: the offline cache is unavailable.', error);
    return null;
  }
}

async function matchCache(cache, request) {
  if (!cache) return undefined;
  try {
    return await cache.match(request);
  } catch (error) {
    return undefined;
  }
}

// Only public learning resources are eligible. Do not cache arbitrary routes,
// source-control files, unknown query variants, or private responses.
const PUBLIC_MEDIA = new Set(['/cover.jpg', '/field-notes.jpg', '/field-notes-480.jpg', '/field-notes-960.jpg', '/images/seal.svg', '/tour.mp4', '/tour-en.vtt']);
const COURSE_LIMITS = { html: 32, css: 19, js: 19 };
const CHALLENGES = new Set(['extra-html-01', 'extra-html-02', 'extra-css-01', 'extra-css-02', 'extra-js-01', 'extra-js-02']);
const PROJECTS = new Set(['project-recipe', 'project-reading', 'project-counter', 'project-studio']);

function knownLesson(id) {
  const match = /^(html|css|js)-(\d{2})$/.exec(id);
  return Boolean(match && Number(match[2]) >= 1 && Number(match[2]) <= COURSE_LIMITS[match[1]]);
}

function eligibleQuery(url, page) {
  const params = url.searchParams;
  const keys = [...params.keys()];
  if (new Set(keys).size !== keys.length) return false;
  const course = params.get('course');
  switch (page) {
    case 'course.html':
    case 'certificate.html':
      return keys.length === 1 && Object.hasOwn(COURSE_LIMITS, course);
    case 'lesson.html': {
      const lesson = params.get('lesson');
      return keys.length === 2 && Object.hasOwn(COURSE_LIMITS, course) && knownLesson(lesson) && lesson.startsWith(course + '-');
    }
    case 'challenge.html':
      return keys.length === 1 && CHALLENGES.has(params.get('challenge'));
    case 'project.html':
      return keys.length === 1 && PROJECTS.has(params.get('project'));
    default:
      return false;
  }
}

function eligibleUrl(url) {
  if (url.origin !== self.location.origin || url.username || url.password || url.search.length > 160) return false;
  const path = url.pathname;
  const page = htmlFile(url).slice(1);
  if (url.search) return eligibleQuery(url, page);
  const reading = /^\/lessons\/([^/]+?)(?:\.html)?$/.exec(path);
  const module = /^\/assets\/js\/data\/lessons\/([^/]+)\.js$/.exec(path);
  return SHELL.includes(path.slice(1)) || SHELL.includes(page) || PUBLIC_MEDIA.has(path) ||
    Boolean(reading && knownLesson(reading[1])) || Boolean(module && knownLesson(module[1])) ||
    /^\/notes\/field-notes(?:\.html)?$/.test(path);
}

const MIME_TYPES = {
  '.json': ['application/json'],
  '.js': ['text/javascript', 'application/javascript'],
  '.css': ['text/css'],
  '.jpg': ['image/jpeg'],
  '.svg': ['image/svg+xml'],
  '.woff2': ['font/woff2', 'application/font-woff2'],
  '.mp4': ['video/mp4'],
  '.vtt': ['text/vtt']
};

function resourceType(url) {
  const extension = /\.[a-z0-9]+$/.exec(url.pathname)?.[0];
  return MIME_TYPES[extension] || ['text/html'];
}

function resourceBudget(url) {
  return url.pathname.endsWith('.mp4') ? 16 * 1024 * 1024 : 2 * 1024 * 1024;
}

function eligibleResponse(response, url) {
  if (!response.ok || response.status !== 200 || response.type === 'opaque' || response.type === 'opaqueredirect') return false;
  if (response.url) {
    const finalUrl = new URL(response.url);
    // A redirect to another allowed page is not the requested resource.
    if (!eligibleUrl(finalUrl) || routeIdentity(finalUrl) !== routeIdentity(url)) return false;
  }
  const type = (response.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
  if (!resourceType(url).includes(type)) return false;
  if (response.url && !resourceType(new URL(response.url)).includes(type)) return false;
  const length = response.headers.get('content-length');
  if (length !== null && (!/^\d+$/.test(length) || Number(length) > resourceBudget(url))) return false;
  return !/(?:^|,)\s*(?:private|no-store)\b/i.test(response.headers.get('cache-control') || '');
}

function releasePath(url) {
  const path = url.pathname.slice(1);
  if (Object.hasOwn(RELEASE_HASHES, path)) return path;
  const page = htmlFile(url).slice(1);
  return Object.hasOwn(RELEASE_HASHES, page) ? page : null;
}

async function matchesRelease(chunks, bytes, expected) {
  const joined = new Uint8Array(bytes);
  let offset = 0;
  for (const chunk of chunks) {
    joined.set(chunk, offset);
    offset += chunk.byteLength;
  }
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', joined));
  return Array.from(digest, (byte) => byte.toString(16).padStart(2, '0')).join('') === expected;
}

// A length header alone is not a decoded-body budget. Count a clone's
// streamed bytes, retaining the original response for the requesting page.
async function cacheableResponse(response, url) {
  if (!eligibleResponse(response, url) || !response.body) return false;
  const path = releasePath(url);
  const expected = path && RELEASE_HASHES[path];
  if (!expected && !PUBLIC_MEDIA.has(url.pathname)) return false;
  return checkBody(response.clone().body.getReader(), expected, resourceBudget(url));
}

async function checkBody(reader, expected, budget) {
  const chunks = [];
  let bytes = 0;
  let timer;
  const deadline = new Promise((resolve) => {
    timer = setTimeout(() => resolve(null), CACHE_BODY_TIMEOUT);
  });
  try {
    while (true) {
      const chunk = await Promise.race([reader.read(), deadline]);
      if (chunk === null) {
        reader.cancel().catch(() => {});
        return false;
      }
      const { done, value } = chunk;
      if (done) return expected ? await matchesRelease(chunks, bytes, expected) : true;
      bytes += value.byteLength;
      if (expected) chunks.push(value);
      if (bytes > budget) {
        // Do not await cancellation of a tee while its other branch is unread.
        reader.cancel().catch(() => {});
        return false;
      }
    }
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
    reader.releaseLock();
  }
}

// Serialize the count/eviction/write section within this worker. The cap is
// an entry bound, not a browser storage quota or a transactional guarantee.
let writeQueue = Promise.resolve();
const pendingWrites = new Map();
let repairFlight;

function pinnedRequest(request) {
  const url = new URL(request.url);
  return !url.search && SHELL.includes(url.pathname.slice(1));
}

function boundedPut(cache, request, response) {
  const write = writeQueue.then(async () => {
    const keys = await cache.keys();
    const runtime = keys.filter((key) => !pinnedRequest(key) && key.url !== request.url);
    if (!pinnedRequest(request)) {
      // Reserve the validated maximum, not the untrusted Content-Length.
      // This is intentionally conservative and bounds decoded runtime bytes.
      let reserved = runtime.reduce((sum, key) => sum + resourceBudget(new URL(key.url)), 0);
      reserved += resourceBudget(new URL(request.url));
      let count = runtime.length + 1;
      const victims = [];
      for (const key of runtime) {
        if (count <= MAX_RUNTIME_ENTRIES && reserved <= MAX_RUNTIME_RESERVED_BYTES) break;
        victims.push(key);
        count -= 1;
        reserved -= resourceBudget(new URL(key.url));
      }
      await inSequence(victims, async (victim) => {
        if (!await cache.delete(victim)) throw new Error('Cache eviction failed.');
      });
    }
    await cache.put(request, response);
  });
  writeQueue = write.catch(() => {});
  return write;
}

async function storeInCache(cache, request, response) {
  try {
    if (!cache || !eligibleUrl(new URL(request.url)) ||
        !await cacheableResponse(response, new URL(request.url))) return;
    await boundedPut(cache, request, response);
  } catch (error) {
    console.warn('Kodingu: a response could not be cached.', error);
  } finally {
    if (response.body && !response.bodyUsed) response.body.cancel().catch(() => {});
  }
}

function canonicalUrl(input) {
  const url = new URL(input, self.location.href);
  url.pathname = url.pathname.replace(/\/index\.html$/, '/').replace(/\.html$/, '');
  return url;
}

function routeIdentity(input) {
  const url = canonicalUrl(input);
  url.hash = '';
  url.searchParams.sort();
  return url.href;
}

function htmlFile(url) {
  const path = canonicalUrl(url).pathname;
  return path.endsWith('/') ? path + 'index.html' : path + '.html';
}

async function cacheDirect(cache, input, { shell = false, timeout = CACHE_FETCH_TIMEOUT } = {}) {
  const url = canonicalUrl(input);
  if (!eligibleUrl(url)) throw new Error('Resource is not eligible for offline caching.');
  const response = await fetch(url, { redirect: 'error', cache: 'reload', signal: AbortSignal.timeout(timeout) });
  try {
    if (!await cacheableResponse(response, url)) throw new Error(`Response not eligible or release fingerprint mismatch for ${url.pathname}`);
    const request = new Request(new URL(input, self.location.href));
    if (shell) await cache.put(request, response);
    else await boundedPut(cache, request, response);
  } finally {
    if (response.body && !response.bodyUsed) response.body.cancel().catch(() => {});
  }
}

function inSequence(items, visit) {
  return items.reduce((done, item) => done.then(() => visit(item)), Promise.resolve());
}

async function visitBatches(items, visit, index = 0) {
  if (index >= items.length) return;
  const proceed = await visit(items.slice(index, index + CACHE_BATCH_SIZE));
  if (proceed) await visitBatches(items, visit, index + CACHE_BATCH_SIZE);
}

async function requireCompleteShell(cache) {
  if (!cache) throw new Error('Offline cache unavailable.');
  await inSequence(SHELL, async (path) => {
    const response = await cache.match(path);
    if (!response || !await cacheableResponse(response, canonicalUrl(path))) {
      throw new Error(`Required offline resource missing: ${path}`);
    }
  });
}

async function precache() {
  // Each release, including a rollback, needs a distinct cache version.
  // Never delete an existing namespace on a failed same-version retry.
  const existed = (await caches.keys()).includes(CACHE);
  const cache = await caches.open(CACHE);
  try {
    await visitBatches(SHELL, async (paths) => {
      const batch = await Promise.allSettled(paths
        .map((path) => cacheDirect(cache, path, { shell: true })));
      const failed = batch.find((result) => result.status === 'rejected');
      if (failed) throw failed.reason;
      return true;
    });
    await requireCompleteShell(cache);
  } catch (error) {
    if (!existed) {
      try { await caches.delete(CACHE); } catch { /* Preserve the installation error. */ }
    }
    throw error;
  }
}

// Do not force activation: a new worker waits until old controlled tabs close.
self.addEventListener('install', (event) => {
  event.waitUntil(precache());
});

function isVisitedResource(url) {
  const { pathname, search } = url;
  return pathname.startsWith('/lessons/') || pathname.startsWith('/notes/') ||
    /\.(?:jpg|svg|mp4|vtt)$/.test(pathname) ||
    pathname.startsWith('/assets/js/data/lessons/') ||
    (search && SHELL.includes(htmlFile(url).slice(1)));
}

async function migrateVisitedResource(current, old, request, deadline) {
  const url = new URL(request.url);
  if (!eligibleUrl(url) || !isVisitedResource(url) || await current.match(request)) return true;
  try {
    const shell = await current.match(htmlFile(url));
    if (shell) await boundedPut(current, request, shell);
    else await cacheDirect(current, request.url, { timeout: Math.max(1, Math.min(CACHE_FETCH_TIMEOUT, deadline - Date.now())) });
    return true;
  } catch {
    const saved = await old.match(request);
    // Never revive stale executable or HTML documents across a security cache
    // upgrade. Keep only eligible non-document media if refresh failed.
    if (!PUBLIC_MEDIA.has(url.pathname) || url.search || !saved || !await cacheableResponse(saved, url)) return false;
    const copy = saved.redirected ? new Response(saved.body, {
      status: saved.status, statusText: saved.statusText, headers: saved.headers
    }) : saved;
    await boundedPut(current, request, copy);
    return true;
  }
}

async function migrateVisitedPages(current) {
  const previous = (await caches.keys())
    .filter((key) => /^kodingu-v\d+$/.test(key) && Number(key.slice(9)) < Number(CACHE.slice(9)))
    .sort((a, b) => Number(b.split('-v')[1]) - Number(a.split('-v')[1]));
  const deadline = Date.now() + MIGRATION_BUDGET;
  let attempted = 0;
  let complete = true;
  // Refresh visited executable/document resources; never serve an old cache
  // as a fallback. Migration is optional and stops at the work budget.
  await inSequence(previous, async (key) => {
    let migrated = true;
    try {
      const old = await caches.open(key);
      const requests = (await old.keys()).filter((request) => {
        const url = new URL(request.url);
        return eligibleUrl(url) && isVisitedResource(url);
      });
      const remaining = [];
      await inSequence(requests, async (request) => {
        if (!await current.match(request)) remaining.push(request);
      });
      const budget = Math.max(0, MAX_RUNTIME_ENTRIES - attempted);
      if (remaining.length > budget) migrated = false;
      await visitBatches(remaining.slice(0, budget), async (batch) => {
        if (Date.now() >= deadline) { migrated = false; return false; }
        attempted += batch.length;
        const results = await Promise.allSettled(batch.map((request) => migrateVisitedResource(current, old, request, deadline)));
        if (results.some((result) => result.status !== 'fulfilled' || result.value !== true)) migrated = false;
        return true;
      });
      // The entry/byte budget can evict a previously copied request.
      await inSequence(requests, async (request) => {
        if (!await current.match(request)) migrated = false;
      });
      if (migrated) await caches.delete(key);
    } catch (error) {
      migrated = false;
      console.warn('Kodingu: visited resources could not be migrated.', error);
    }
    if (!migrated) complete = false;
  });
  return complete;
}

async function activate() {
  const current = await openCache();
  try {
    await requireCompleteShell(current);
  } catch (error) {
    // Eviction can happen between install and activation. Do not destroy
    // older namespaces when the new shell is incomplete.
    console.warn('Kodingu: offline shell is incomplete; reconnect to repair it.', error);
    return;
  }
  try { await migrateVisitedPages(current); }
  catch (error) { console.warn('Kodingu: offline migration could not finish.', error); }
  await self.clients.claim();
}

self.addEventListener('activate', (event) => {
  event.waitUntil(activate());
});

function trackWrite(identity, task) {
  const existing = pendingWrites.get(identity);
  if (existing) return existing;
  const work = Promise.resolve().then(task).finally(() => pendingWrites.delete(identity));
  pendingWrites.set(identity, work);
  return work;
}

async function repairShell() {
  const cache = await openCache();
  if (!cache) return { complete: false, migrationComplete: false };
  try {
    await visitBatches(SHELL, async (paths) => {
      await Promise.allSettled(paths.map(async (path) => {
        const url = canonicalUrl(path);
        const saved = await matchCache(cache, path);
        if (saved && await cacheableResponse(saved, url)) return;
        await trackWrite(routeIdentity(url), () => cacheDirect(cache, path));
      }));
      return true;
    });
    await requireCompleteShell(cache);
    const migrationComplete = await migrateVisitedPages(cache);
    return { complete: true, migrationComplete };
  } catch { return { complete: false, migrationComplete: false }; }
}

function repairOffline() {
  if (!repairFlight) repairFlight = repairShell().finally(() => { repairFlight = undefined; });
  return repairFlight;
}

self.addEventListener('message', (event) => {
  if (event.origin !== self.location.origin) return;
  const data = event.data;
  if (data?.type === 'offline-cache-name') {
    event.ports[0]?.postMessage(CACHE);
    return;
  }
  if (data?.type === 'offline-repair') {
    event.waitUntil(repairOffline().then((result) => event.ports[0]?.postMessage({ type: 'offline-repair-result', ...result })));
    return;
  }
  if (data?.type !== 'cache-page' || typeof data.url !== 'string') return;
  let url;
  try { url = new URL(data.url); } catch { return; }
  if (!eligibleUrl(url)) return;
  event.waitUntil(
    caches
      .open(CACHE)
      .then(async (cache) => {
        const identity = routeIdentity(url);
        await pendingWrites.get(identity);
        if (await cache.match(url.href)) return;
        await trackWrite(identity, async () => {
          if (await cache.match(url.href)) return;
          // A controlled navigation may have cached the equivalent .html
          // alias before the document's load message reached the worker.
          if (resourceType(url).includes('text/html')) {
            const alias = await cache.match(htmlFile(url) + url.search) || await cache.match(canonicalUrl(url));
            if (alias && await cacheableResponse(alias, url)) {
              const copy = alias.redirected ? new Response(alias.body, { status: alias.status, headers: alias.headers }) : alias;
              await boundedPut(cache, new Request(url), copy);
              return;
            }
          }
          await cacheDirect(cache, url.href);
        });
      })
      .catch(() => {
        // The page is still usable online when its offline copy cannot be stored.
      })
  );
});

// Bound waiting for response headers without imposing an eight-second
// deadline on a body that the page has already started consuming.
async function fetchWithDeadline(request) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), NETWORK_HEADER_TIMEOUT);
  try {
    return await fetch(request, { signal: AbortSignal.any([request.signal, controller.signal]) });
  } finally {
    clearTimeout(timer);
  }
}

function scheduleCache(cache, request, response, schedule) {
  if (!cache || !eligibleUrl(new URL(request.url)) || !eligibleResponse(response, new URL(request.url))) return;
  // Clone before returning the online response. Cache failure must not
  // delay the page or turn a successful fetch into an error.
  const identity = routeIdentity(request.url);
  if (pendingWrites.has(identity)) return;
  try {
    const copy = response.clone();
    schedule(trackWrite(identity, () => storeInCache(cache, request, copy)));
  } catch { /* Uncacheable response. */ }
}

async function navigationFallback(cache, request) {
  const url = new URL(request.url);
  if (eligibleUrl(url)) {
    const canonical = canonicalUrl(url);
    const file = htmlFile(url);
    const cached = (await matchCache(cache, request)) ||
      (await matchCache(cache, canonical)) ||
      (await matchCache(cache, file + url.search)) ||
      (await matchCache(cache, file));
    if (cached) return cached;
  }
  return await matchCache(cache, 'offline.html') || new Response('<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Offline · Kodingu</title><main><h1>Page unavailable</h1><p>Reconnect and reload this page. Your saved learning data has not been cleared.</p><p><a href="/catalog.html">Open the catalog</a></p></main></html>', { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Content-Security-Policy': "default-src 'none'; base-uri 'none'; frame-ancestors 'none'", 'Cache-Control': 'no-store' } });
}

async function networkFirst(request, schedule) {
  const cache = await openCache();
  try {
    const response = await fetchWithDeadline(request);
    if (response.status >= 500 && eligibleUrl(new URL(request.url))) {
      const cached = await navigationFallback(cache, request);
      if (cached) {
        response.body?.cancel().catch(() => {});
        return cached;
      }
    }
    scheduleCache(cache, request, response, schedule);
    return response;
  } catch (error) {
    if (request.signal.aborted) throw error;
    const cached = await navigationFallback(cache, request);
    if (cached) return cached;
    throw error;
  }
}

async function networkFirstAsset(request, schedule) {
  const cache = await openCache();
  try {
    const response = await fetchWithDeadline(request);
    if (response.status >= 500) {
      const cached = await matchCache(cache, request);
      if (cached) {
        response.body?.cancel().catch(() => {});
        return cached;
      }
    }
    scheduleCache(cache, request, response, schedule);
    return response;
  } catch (error) {
    if (request.signal.aborted) throw error;
    const cached = await matchCache(cache, request);
    if (cached) return cached;
    throw error;
  }
}

async function cacheFirst(request, schedule) {
  const cache = await openCache();
  const cached = await matchCache(cache, request);
  if (cached) return cached;
  const response = await fetchWithDeadline(request);
  scheduleCache(cache, request, response, schedule);
  return response;
}

async function videoRange(request) {
  const cached = await matchCache(await openCache(), request.url);
  if (!cached) return fetchWithDeadline(request);
  const range = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get('Range'));
  if (!range || (!range[1] && !range[2])) return cached;
  const file = await cached.blob();
  const suffix = !range[1];
  const start = suffix ? Math.max(0, file.size - Number(range[2])) : Number(range[1]);
  const end = suffix || !range[2] ? file.size - 1 : Math.min(Number(range[2]), file.size - 1);
  const headers = new Headers(cached.headers);
  headers.set('Accept-Ranges', 'bytes');
  headers.delete('Content-Encoding');
  if (start > end) {
    headers.set('Content-Range', `bytes */${file.size}`);
    headers.delete('Content-Length');
    return new Response(null, { status: 416, headers });
  }
  headers.set('Content-Range', `bytes ${start}-${end}/${file.size}`);
  headers.set('Content-Length', end - start + 1);
  return new Response(file.slice(start, end + 1), { status: 206, headers });
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  // Unknown navigation still needs the offline fallback. It is never stored
  // because storeInCache independently checks eligibility.
  if (request.mode !== 'navigate' && !eligibleUrl(url)) return;
  const holdsCode = /\.(?:js|css)$/.test(url.pathname);
  let handler = cacheFirst;
  if (url.pathname === '/tour.mp4' && request.headers.has('Range')) handler = videoRange;
  else if (request.mode === 'navigate') handler = networkFirst;
  else if (holdsCode && !pinnedRequest(request)) handler = networkFirstAsset;
  const pending = [];
  const response = handler(request, (work) => pending.push(work));
  event.respondWith(response);
  event.waitUntil(response.then(() => Promise.allSettled(pending), () => Promise.allSettled(pending)));
});
