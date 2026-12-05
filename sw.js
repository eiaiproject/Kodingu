const CACHE = 'kodingu-v76';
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
  "404.html": "92aa39116e2f0b41e6e059ea8ccdede3274d15fc92a76a0a19c39c14d2bc3444",
  "assets/css/app.css": "7e87361738e0b35e2a93a97cc7c028bf5ad12103b9db797aba44f35b55c14ba4",
  "assets/css/base.css": "c16e9704f66bd556116953593d1a01b298c400330ef78dadf147f7a0a3be789f",
  "assets/css/fonts.css": "6c1f275bd754ce7797dbc01aa90fa78ab7abbc712e72fc6eda17555c48120337",
  "assets/css/static.css": "e45992ecb0790219abc3a82a4b7adbfadf9b5d6e4114beef6a84827d38614fb2",
  "assets/fonts/ibm-plex-mono-400.woff2": "c36f509c0a8f9f85f29cb44bc8701d8a9e0b14c499e77a884f789ead7093a7ac",
  "assets/fonts/ibm-plex-mono-500.woff2": "a76f53ca6612e7b3828eec2311098675b7f9849ae4169a8bcef6302aec02a6c0",
  "assets/fonts/public-sans.woff2": "c1b6da516e0062e9c2f341b3a51dd2d621d946da72f06c6cfe05fd9d2dd8622d",
  "assets/fonts/shippori-mincho-500.woff2": "7e2b2f7dffbc18bebdd739c1d580243b892447465cd33627d7510f8ef50ae962",
  "assets/fonts/shippori-mincho-600.woff2": "766aefd5a6e44e59467dedfa0b000a088576ba03c861f05bfa329bc1ff651828",
  "assets/js/core/app.js": "426a6077a6b15249581f4db1e218010e71698a258942acc6107d873b49ada4b0",
  "assets/js/core/chrome.js": "5c46e785fcdc41ab4f3d5f56306b160e42ce2abfc197bb8cba8a6a593ce75180",
  "assets/js/core/diagram.js": "ed39dffca7172ec0de03969b6dd2fc7e24dcdd5f90af5a0d5dbe345cb75a1e34",
  "assets/js/core/html.js": "f39a42caf38ce4e893c30d817744ae5800d2a8f6a569583e687a7e424f4be767",
  "assets/js/core/icons.js": "bc77b7a023e6093de83e70af245dede1ffcd97158664caa8d5c723503b0c51bd",
  "assets/js/core/inert-document.js": "ef22628605ea1c7023165c666f265c0573b2486b255d5fa85cc2d3ad9005c756",
  "assets/js/core/offline.js": "8cc5c8039ed26e1451f98d98b515b46db2b7fc1f177fdf490bf13bc8fe5a7cf1",
  "assets/js/core/preview.js": "0b20321fcb8070445e2bc0e90678a7a1c2cdfdaebbf21bbaf494e9375e59d6c1",
  "assets/js/core/seo.js": "3caebda54c56898a3ce4b6904dcec282e7e0279fb21974ae383773af3aaa5379",
  "assets/js/core/storage.js": "82cdc55a5704a8d8419c9d6312afad42a8ed6903a7a9e2e5148edf50bfecf7e3",
  "assets/js/core/theme-init.js": "010ef26abcb187c76a35441f0cf6a567d022cfa98b30a6bb981d6b9483d8567c",
  "assets/js/data/course-index.js": "fc75d9fb87637b9ae44e63b21f24791514f4617b1a00841e45c29054cbd6befb",
  "assets/js/data/data-challenges.js": "afd2c8732101f061d6cfc786965e767e567f74e1815c6c9025c756691df7d82a",
  "assets/js/data/data-helpers.js": "af4a60a6c5653adee1f73e8438a8fe3ce000e627849f2d659b87316b18f159fc",
  "assets/js/data/data-projects.js": "8c44c29da7ac24e22dc664fc8ed6f820bbfd6057aefe666928d740477cd9ac12",
  "assets/js/data/lessons/css-01.js": "b385461c3822e0e7b21e020177886ae61ecd8cf3165364f0dd158be959e1c740",
  "assets/js/data/lessons/css-02.js": "ef15c5b1b7a44d0331614dc8e460fea3f29dd9b2cdc00eb225ab2fa4ba35fbd1",
  "assets/js/data/lessons/css-03.js": "dd02c5fd7b2968ce9a7769a4518c66645a4c5ba744cc90f88f7dcf78319f59cf",
  "assets/js/data/lessons/css-04.js": "58df019bddb78f970874d3c3234beb018c253a58b6fa42891cd6a9d7fbe64189",
  "assets/js/data/lessons/css-05.js": "83e839d6cfe01013ec770e110ce1465fb27671dc744ef3b7e7b59c3588527a12",
  "assets/js/data/lessons/css-06.js": "a54bef633ab6a37403cb7b74d346e37a31c89a8f64053c11e15d70a92539b8a6",
  "assets/js/data/lessons/css-07.js": "3c07cf0c77dc0f240b6dac1270e7b5405cb95647c7dee801ad836173f38b5673",
  "assets/js/data/lessons/css-08.js": "e188b4c9c9095f14af25379088e95b4cf7862779721b2f48d4cfb992f64307cd",
  "assets/js/data/lessons/css-09.js": "3f8aa10a29a1d35ad23bfbae76250a39c5cabe36d3d574c7f96e7bcb6937bb71",
  "assets/js/data/lessons/css-10.js": "6be66768e7288c575be5adc9a321e99f76c88d975afb7a2f7ef1df2b9d3fdb78",
  "assets/js/data/lessons/css-11.js": "aebab17164e3d3799fa45ff2284111235f6db376372ec6e7b0cd6c3839460080",
  "assets/js/data/lessons/css-12.js": "089f1a4f40f956643befa1ba5aa9a3b865e683a5e715f487e1cfec094f2c34df",
  "assets/js/data/lessons/css-13.js": "07dc66719b20bc48d766ab9c9e2b91b467aeb79c33c76a43fdfa01bbbd175e37",
  "assets/js/data/lessons/css-14.js": "659426ec20be2f07842f515ee01e8a439d19e1032eabf9e54816e896f8d11ffa",
  "assets/js/data/lessons/css-15.js": "fafb861c4bf10296092afc946df41a3071fe2effbac138e0302783b9e94c4eb8",
  "assets/js/data/lessons/css-16.js": "040d67321ed42f774e0534120742e58ee38ddc0794558140db26123f0a55a3ab",
  "assets/js/data/lessons/css-17.js": "12cc57d46488f93ce3129cffa2bfff0bc6cbbabb1152dbbeb161520f9ffd51ea",
  "assets/js/data/lessons/css-18.js": "bbbd735ad02799df3f1ddc92355391cc1c6a59eaa6cb69a85e7f548abbb389d1",
  "assets/js/data/lessons/css-19.js": "6e37e8da3b8f226ef58780d9abca011411cd1a67b2f2bcd21300b5f32bf90a51",
  "assets/js/data/lessons/html-01.js": "8f9d912788faf14714c4548d06b5fabe9ad4d2900c8da78c9d3096e800e51159",
  "assets/js/data/lessons/html-02.js": "df85550cdbae16696477fa6880c8cc6168816a0a4df501685c2c230cf3906a3f",
  "assets/js/data/lessons/html-03.js": "cdfe7cac9c0fc3a84d8a088996a680de871bc22f477f2a3880e150170f55c3f8",
  "assets/js/data/lessons/html-04.js": "627ab0d8542875768c2f15a092201cbf8831bebc01dbf42da4e38e652bbe2e2e",
  "assets/js/data/lessons/html-05.js": "5e10d460e29bc10c471e520140d761959bf94f76eba239d875c90665b431d5be",
  "assets/js/data/lessons/html-06.js": "4bec4c89c5fa090db3ab96277dd430142a8ed468fad8deefac0eb765ebce36e0",
  "assets/js/data/lessons/html-07.js": "1c240c97554feba821d0929e39c7580558f64f761335502d3dba7ca36d65da23",
  "assets/js/data/lessons/html-08.js": "f2e8065c39fe5d7472340258e0836055323dff491d1b67931e83a77203a6be9c",
  "assets/js/data/lessons/html-09.js": "d2d41f5a0dcd29fab1f81863f654704dbb62ad6109aab6385a71eb201d6b9254",
  "assets/js/data/lessons/html-10.js": "f34714c8e36d20e34500318f1df22083879d3ded08e76e4302fb10c239861d5a",
  "assets/js/data/lessons/html-11.js": "3c68a3775ab9893552700b2ea1ce3e210cee8ab84bc97fe5360c97d67e015f68",
  "assets/js/data/lessons/html-12.js": "1fc0d359c2564055d0f84a79539d05181d0368b026d2bee91dde921aa5d5cd54",
  "assets/js/data/lessons/html-13.js": "7fe5d4ffde99aef6732bf550b13e460c7b96f29f030abff531d5eb9af030e2b1",
  "assets/js/data/lessons/html-14.js": "c5e11ffe0243e27eab38d0bb40a4355414eb0a0d7e54af50db0f202028135c99",
  "assets/js/data/lessons/html-15.js": "6a182ec1a5827bea881fac4ce9420d2e338fd75b4e43d0d3c7356feedc7819ea",
  "assets/js/data/lessons/html-16.js": "365cdd0a54ebf0b49e20d8debee9b5c2470b065f1f442cf033ce6a3fab458bd0",
  "assets/js/data/lessons/html-17.js": "0a403645eec701f89866303b0b0aa08d68ca6c3e8de3c91c8d36d733ecc24176",
  "assets/js/data/lessons/html-18.js": "3e95af6d25e6934e39b051e0b0c673a2613b1599f78404891832e11c82bc99f3",
  "assets/js/data/lessons/html-19.js": "572fb645159ad7ede9de65716b0c07b6e565176216a212894a99cb2fef4f6e7f",
  "assets/js/data/lessons/html-20.js": "190018b3e7ef16162bc6f5d2be04a3f9f6b8809c65b28e178a710c0791156abf",
  "assets/js/data/lessons/html-21.js": "e898790494e74b215b5ff5e566c1caf7ce8f5ed6970203192da063ee8b1fd53b",
  "assets/js/data/lessons/html-22.js": "0eb90e7bdf2f193ef34f9eb5d487e5b3fb2c1fc9e8a3425cd9877d3816df657b",
  "assets/js/data/lessons/html-23.js": "bfbd51520077b2739fc10bd9235c73b8d02d8bac8f8d8e00b4fd8b245d931c99",
  "assets/js/data/lessons/html-24.js": "3138cd171b90a7040b9ccffeadea5dacbbc6283a433e3e7898e5e0d73dbf193e",
  "assets/js/data/lessons/html-25.js": "e0d2ebc9f79d01c8b7d93abaf8529e10f98345403e0a46b329366baa0279d8b4",
  "assets/js/data/lessons/html-26.js": "284128bc06abb316dd9848ca028efa6cfd7a2e98e53268c6261995b2e63b5405",
  "assets/js/data/lessons/html-27.js": "631604d5c34999d6fc1b4239873ccedcd5a27166b2ec479e4d8c217fab8ca350",
  "assets/js/data/lessons/html-28.js": "da091accf1b28341e69dad7cad09c92dde7cd69c21ad5773d7286ced047f18ff",
  "assets/js/data/lessons/html-29.js": "b55aa10ad39f835a8c0d7958283b8464a7b78f7c5ec18891e9c6fe0bf1e6586d",
  "assets/js/data/lessons/html-30.js": "b8001ecd9dbc459c93ac361717c4231e38c2080fbdbb6cd880045c118cc65695",
  "assets/js/data/lessons/html-31.js": "5486b4acb431e2875c56608456a53ae1ef5484e3d30b77346e97026ceb49f0ad",
  "assets/js/data/lessons/html-32.js": "3a1edd7a12661bba2752a2744f231713c3e9884dbbd1013c304ad35621686102",
  "assets/js/data/lessons/js-01.js": "8f11f3200e523545e2d13de86e85c42d07bce65dc75ccd78f6c3ef16b14741d7",
  "assets/js/data/lessons/js-02.js": "8c0c13a385d8b57909cd756aa3e3710d241c1ac1310d26a745db57bbcaeffec1",
  "assets/js/data/lessons/js-03.js": "2d535dc63f0b48197732e7bda1202fe82dbd45b8c4b763564430296e2ec1851c",
  "assets/js/data/lessons/js-04.js": "ea6f38b3d75afc9502761b87bc57eb68c4ae09f26db61080e3580f09ae9cdcc9",
  "assets/js/data/lessons/js-05.js": "ab5799416be86961d80aa3c0f9d1d197129d85dcbae15bf5c3eff7ac89947e40",
  "assets/js/data/lessons/js-06.js": "27ed788ef8008e0d3ac7bd3c32bed712d3eb60e12959d993fdf36591eeb86493",
  "assets/js/data/lessons/js-07.js": "5528c6536821c201e36c4b1c30ad5cc24729eacb17e4835e34d4a4ea0552180e",
  "assets/js/data/lessons/js-08.js": "64d19bc85df16474f87fd0f58c384997243d2528d4410d632ebb089999ceabcf",
  "assets/js/data/lessons/js-09.js": "958a65ef49bcd19e017f41b5e8584c816d8ea2873d88a152d369bf9c51993b70",
  "assets/js/data/lessons/js-10.js": "c58e81958cde588b6e25e8b95ce9a1f460e34248a80ef25c13d10af7e77928d8",
  "assets/js/data/lessons/js-11.js": "e9dd6f2c8bd38f66bdd40e8e6cbb3937ec513ea82957c0ebc53e001400486861",
  "assets/js/data/lessons/js-12.js": "63375ab6aaffd3b3bfbf20facc11ec36d50549aa472df69a40e85d3a87ee89c7",
  "assets/js/data/lessons/js-13.js": "5c72b70e9073734576028de115a31c77ae007eb1fc66f0b5945ac0a11b2f965c",
  "assets/js/data/lessons/js-14.js": "c14ed3ddf407f5b599457c5d4fd23cccc2b8b4ed7d2f7aa152647e6f879992a5",
  "assets/js/data/lessons/js-15.js": "57f7510b01df6a16ff399d0175e5af28dcbddf9f0077a4e0e494c6873899814e",
  "assets/js/data/lessons/js-16.js": "950aa2740140f439253c731664c9c022eb39b131d83ab3daa0333887f11d04df",
  "assets/js/data/lessons/js-17.js": "cf3980773863eb6eb037bacc6ada65186d61f6e0628d25fd897bb700b412364e",
  "assets/js/data/lessons/js-18.js": "50bde20ed2c76ebabd718ecca93c7346556e8e976e1670f61d63b148583221f4",
  "assets/js/data/lessons/js-19.js": "bb87764ca6114b993b05be813157187cf108b57f119d699b65608721b8d17f9c",
  "assets/js/data/quiz-feedback.js": "7749438cb83af57ddf3d41ff32837970b7abdd8706752157ab209cf0f5cb0fa2",
  "assets/js/editor/editor-history.js": "6925d79a78e6281ed7e353a3d39cb47d6605e96f04234f654325185a46050190",
  "assets/js/editor/js-runner.js": "caad370dc0355839a811a81a7bdcaac59053dc3dffa495454bca5346633e9ff4",
  "assets/js/editor/lesson-media.js": "917ddde6dd441aeea0013c7c4d9184c3e9832519872d196a2a3ce9dd08aaee27",
  "assets/js/editor/preflight-frame.js": "67550ed43e45b40f5cd0d6d41271eb8141e03b2c22b0c39b94c3f19970b84205",
  "assets/js/editor/preflight-worker.js": "6f18b7db6d6458abe9f95b3cfd6034c743758c6a97c61289be83b58d8a19ddab",
  "assets/js/editor/runner-frame.js": "88528c4b3742e70d3db1c1f03e31558e0f8ba56d41d2cf5be1eefe946a94326a",
  "assets/js/editor/workspace.js": "a4618679b98e0f0f49d0de36e17f205407df695cf66017f90e10259d4fcfe86e",
  "assets/js/pages/catalog.js": "23e32d76cc3cf34f982915dc2ad8c346391bb3b5231a2566965a14e65604ee8e",
  "assets/js/pages/certificate.js": "fbdb762d10b53959dc3aa3bd226b6a8968e0e1d2306b1d2a185756b802fca6e7",
  "assets/js/pages/challenge.js": "ada2622b0e7d2e3bd2ec4a7d1b5f78b4d0e91cc42ac259e32bbe913612f86e1e",
  "assets/js/pages/course.js": "ba16af2ea9354fbba48cdce8528c7437d632e78020be10081273adb96f6f0e68",
  "assets/js/pages/home.js": "4f43258bf57b4ec7ff3e86703247b355aaee38ffd51766999323b78fa0b75880",
  "assets/js/pages/lesson.js": "5d6cb30feb4ad219fa7bdef05fbeae8d33bfe642391dc48c38bfde777c33c99b",
  "assets/js/pages/not-found.js": "7edf5dbb30227fd1b7de4d5f424f1e0e6af9cee40f69ef85c396474d4d864d03",
  "assets/js/pages/offline.js": "398f3627d7402efc343c96080340f13bdfd5f6302ae0963248534d42539d8bfb",
  "assets/js/pages/practice.js": "7a819562ed0db205e3bd7bf9613c01c9bd996e6b8075a22448d90f258403ca7b",
  "assets/js/pages/progress.js": "ec8a99d51693971c28fbeefe91f561dd767705697889a400f7e7dd126bc795ec",
  "assets/js/pages/project.js": "c948b60f1492516c0142a4c6c605ca1a7327165077875307816a2ae457b1b6a1",
  "assets/js/pages/projects.js": "b3040037a1cbbea4e5910f87988ae170b9e2e8443fde19b5391a3879df25b628",
  "catalog.html": "43c007f272f1ff631c14c929782ac25a1ea8af2ce9451c388e7674a07f249ea5",
  "certificate.html": "2dc28d3aed9fbfc7e85fba1d2651f8595d8e4b3402c5770a4b48fb06d97b1422",
  "challenge.html": "0d2e80cbc1106d0a3b93b8b17d4b79c1f32731d1d6018c2a6275751eb4b46ec3",
  "course-css.html": "0b6e054b4a0d16519d1ea27860804461ebfba63bc3295f1647f13d31eb33e0c0",
  "course-html.html": "e6fd677114af00f875da79be4d4ab9cfa71b08a8a2ce555893b9fa6352a0be30",
  "course-js.html": "ebdd99050351face2bf326c783d3c838a211dc58ac95e900a6dafb40e70a25bb",
  "course.html": "84fa618a7001891ff4d76e53e8c307e1e33e39a7e4dea29ad0dbe38a0e023619",
  "favicon.svg": "4d7142901fd5121c144df7a09f9f70db428cb2df5cdaa756c35e279b3ece7e1e",
  "guides/your-own-website.html": "9871352da92fc013c750b8e6cb20498b5e57169f07ef48e28a071c062d7438d6",
  "index.html": "4aaf57ce54067ea79ad968d79c8905cb7a96650398a78f4c12f3dac55620d1c2",
  "lesson.html": "36a7b12d21a801660a821a5395257229222d5059190264443e91d3d0db6401a1",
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
  "notes/field-notes.html": "8486aaba7930e96fcb4d4ae647527afe6d3f6a04b43260e0322b82e0906fa18b",
  "offline.html": "264a957e92c6df333957241f43877c8c4a6226835892bfb6ed8f6d5ec75ea5fa",
  "practice.html": "488841a471a9b93241291c626c55d94e1f3753aa6f1a49d2c3901c8f2f887a03",
  "privacy.html": "b5762962fb0fd84ad50d726b5759e5e7beb9c40aaf0e2ad9843b4bc8e158fc04",
  "progress.html": "73f55c8b99cd415cd7e1234a4205315c0801b1bbf4bedb1f7ab0ec960926a927",
  "project.html": "3296359ec30a61e8fecdb8d477d01df4d92b61129cbe6f440846b5224342143a",
  "projects.html": "7591f409ba766a117c4b744e1f7e7809a7af765676cf42a438705aba1bdd28c1"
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
