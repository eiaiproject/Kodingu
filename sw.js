const CACHE = 'kodingu-v75';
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

// Generated release fingerprints: Git blob IDs, used only for accidental
// deployment skew detection, not authentication or a security trust anchor.
// Regenerate with scripts/verify-offline-release.mjs --write after edits.
const RELEASE_HASHES = {
  "404.html": "47dad8d397db2990c21ae8f1a580553d35ddafeb",
  "assets/css/app.css": "5a33b8e3f74b77ac4ea23b6428165abe2953e127",
  "assets/css/base.css": "9a0fd72024850b78ca0e56368304ccb6c0c066d5",
  "assets/css/fonts.css": "fb062301d2e2ec0604c3d528dfd3a6a6a671bb0e",
  "assets/css/static.css": "d542f6176cccdfdf9d9fddbc1865ac486a4152d0",
  "assets/fonts/ibm-plex-mono-400.woff2": "52b6c7595dd5e2106676e7c52fcff18539607879",
  "assets/fonts/ibm-plex-mono-500.woff2": "3308bce2432c298817ed344eeac33007c83cecd0",
  "assets/fonts/public-sans.woff2": "6631ea40dd6a97d112959c9fa8c8f840acbf67c4",
  "assets/fonts/shippori-mincho-500.woff2": "5ced7d8840099279562ade25e80e75f2e4086a39",
  "assets/fonts/shippori-mincho-600.woff2": "acc50884b100c06076cbbf44af06eeb8067f0132",
  "assets/js/core/app.js": "1cc5310f469d2f12d07925cd43791214ab4f7da2",
  "assets/js/core/chrome.js": "e63f1e9816a4760e48a97faeda43f0362f905157",
  "assets/js/core/diagram.js": "59c6087fa59c47ee601de7f0409aae5e07896ac5",
  "assets/js/core/html.js": "5ec8f2e040e8d638367912ceed98622add3cde69",
  "assets/js/core/icons.js": "34376ea623c8480f2587114282f8cb87704a3e3e",
  "assets/js/core/inert-document.js": "29f3e454dc4a7218e6c241a641b1bf1ffcb7990c",
  "assets/js/core/offline.js": "87a4c6376c8563592ec8964be78c07300d22840b",
  "assets/js/core/preview.js": "da8f7092750d00ba8057f615400db5457e6496b4",
  "assets/js/core/seo.js": "eb56374ed4680b855a3b756f69b172257778c375",
  "assets/js/core/storage.js": "85ae1b5493f9cd8a2ec16ea0b1dbb9442dcca410",
  "assets/js/core/theme-init.js": "ffba4c60f68c765190da1470ca4e305ee2b2de58",
  "assets/js/data/course-index.js": "fff0589188b577e1508b74757a9c9f11e44abba8",
  "assets/js/data/data-challenges.js": "05f5c2c66a1ca6ab2926e858632685acf8acfac7",
  "assets/js/data/data-helpers.js": "501052c01dabb6b6fccf237a36f4562ccc46d3f0",
  "assets/js/data/data-projects.js": "7380b13e579cb3a9cc7ce36ec93f44ca59a41b79",
  "assets/js/data/lessons/css-01.js": "a6678e742db3e013ee61ebd7b69814b87506aa05",
  "assets/js/data/lessons/css-02.js": "36a34bd33c7b07a4de5674c8c0ec7e0c792a1876",
  "assets/js/data/lessons/css-03.js": "f6db6ea4ec5055e264b87ae6026cf507e31d4659",
  "assets/js/data/lessons/css-04.js": "bb987764b46c41f36f27f20fe8f832adb201d90b",
  "assets/js/data/lessons/css-05.js": "a31870c2fa14f9ca6eb00a76c9388fb9f10a8da9",
  "assets/js/data/lessons/css-06.js": "e06b3fd2ed0076c2ce5ed9b7346dcde7b47981ee",
  "assets/js/data/lessons/css-07.js": "e4a304854c40195b69245f3bba086501f5408e97",
  "assets/js/data/lessons/css-08.js": "b5c8fe940f3753a8effaf00d6f07ac35d99d2adc",
  "assets/js/data/lessons/css-09.js": "a31418fb12b5bf57da92372bce51cbd3c998070a",
  "assets/js/data/lessons/css-10.js": "d0e52cd9f71e2372d1fd405ed8aa390007802256",
  "assets/js/data/lessons/css-11.js": "8ea35440fa86bde8ea15553dc3b0fc8e3cb75656",
  "assets/js/data/lessons/css-12.js": "c1c5e3ab5346220d6509745639edd888f9d9cf5f",
  "assets/js/data/lessons/css-13.js": "c40284e3f4638c32d204e9bb1d94beeee0f41572",
  "assets/js/data/lessons/css-14.js": "aa0aea10e31b837217785abf13d1efd82b6dd879",
  "assets/js/data/lessons/css-15.js": "444cff94f6d3647861a69c368e4f5c5a4a41f4f8",
  "assets/js/data/lessons/css-16.js": "519516724fdd453bae3e9a7c387a6a351c5078b9",
  "assets/js/data/lessons/css-17.js": "ad85d66dde94f680476b76e8fcc910c40686f1da",
  "assets/js/data/lessons/css-18.js": "029968a858c3d410e026b9e208b18b15ef8c6be5",
  "assets/js/data/lessons/css-19.js": "1d7aa9d5f9d20565ae4a4a91b35682094a95aa20",
  "assets/js/data/lessons/html-01.js": "8fa365a7ac13ad29a42b5d9b158daba49a7b696e",
  "assets/js/data/lessons/html-02.js": "0d319e96512b7c03b68b2afb1d50f46a9f3ff83d",
  "assets/js/data/lessons/html-03.js": "b06d05bccb9a25f23a409faf9158040105f0d0c9",
  "assets/js/data/lessons/html-04.js": "74f8836383d7acc02bb1e20504a91518d3830901",
  "assets/js/data/lessons/html-05.js": "b8e17ddd1d00164e0c1ada2bd7a678dc96f3e03b",
  "assets/js/data/lessons/html-06.js": "95dc3b0e23ad9d0917c684a1f4dffb2f01586194",
  "assets/js/data/lessons/html-07.js": "9260d513ba1f08297115ab2672945528e97cb5ca",
  "assets/js/data/lessons/html-08.js": "0791ff817bb230ef72bbc261b0c8c9ca5c368a9f",
  "assets/js/data/lessons/html-09.js": "f1fc5ce76361c566ab9b51009d29be7921e86837",
  "assets/js/data/lessons/html-10.js": "5b1e2441b4966d7a42ea5acfe2b6aa43fb3f3f86",
  "assets/js/data/lessons/html-11.js": "a583b44b807b1d427cfe6a75a337dcacb7fa2335",
  "assets/js/data/lessons/html-12.js": "024650d3ee62bfe9c3e267b811b726fc87dc952f",
  "assets/js/data/lessons/html-13.js": "ddb99b5a1325457f85e14a70bcbb01db80d90bfe",
  "assets/js/data/lessons/html-14.js": "89e7293b4b1ae3cd05cf43b59ecf1c4a668cff3a",
  "assets/js/data/lessons/html-15.js": "ecd84e628eafc4c5851ecdcdff638d68a44a2b14",
  "assets/js/data/lessons/html-16.js": "ca1808da110f11e6af985efe777610bde2e4ca9e",
  "assets/js/data/lessons/html-17.js": "2d822eaa25cba2bf1c08cb2125f1c1811b0e67a3",
  "assets/js/data/lessons/html-18.js": "a7053959bde9079139f7a8e4668a9d9cad87b714",
  "assets/js/data/lessons/html-19.js": "d0de1397f503744688d2a56a683bb3d37d63be7f",
  "assets/js/data/lessons/html-20.js": "783b9ad117935a99d4bc4340dc916e904e8db748",
  "assets/js/data/lessons/html-21.js": "57e6cc97cc23b22af795d1402f90afa81765c8d8",
  "assets/js/data/lessons/html-22.js": "17fae7620335556c72cc3dc01062a44e5794ec53",
  "assets/js/data/lessons/html-23.js": "e8ee4352482f8fec04cdf03326fc5120aaaf5bdf",
  "assets/js/data/lessons/html-24.js": "0ccd83a86aea1dbd3ea84449722c19a7ad5e705c",
  "assets/js/data/lessons/html-25.js": "cffae9f13f4f0d8be224567e0fbd24097120e3ea",
  "assets/js/data/lessons/html-26.js": "d36e175dfdd9393b5cb61c7a53b015f72dfe5143",
  "assets/js/data/lessons/html-27.js": "07dbedf7816ce99bc35534ab291809202a6766f7",
  "assets/js/data/lessons/html-28.js": "7672c7f2f28eb768790cd03bdd1c77d1aa28d6b8",
  "assets/js/data/lessons/html-29.js": "b2933c9f4ccfb89222372f29a08c3915c844e94b",
  "assets/js/data/lessons/html-30.js": "4d63bd270c61213b600d71b67cd4fd6d1012ca07",
  "assets/js/data/lessons/html-31.js": "151ac992cbc9848b6e6339e79ab9fc1a2aeadf75",
  "assets/js/data/lessons/html-32.js": "d47bf9b48548c84f8e5933e03eda11609c7d38f0",
  "assets/js/data/lessons/js-01.js": "1e89421ccd3f1de102a69d486995cedee9271085",
  "assets/js/data/lessons/js-02.js": "1a19417652755a244e0ddbc71115e0bf3cad4478",
  "assets/js/data/lessons/js-03.js": "ed14a90cc518968625e3e7a5e56e621d86fabea1",
  "assets/js/data/lessons/js-04.js": "79e2fb62195240cd54cf7d3dcbff0390bf03e763",
  "assets/js/data/lessons/js-05.js": "c23f96a4537d0b9b07dbd99e6a0088fd2c60baf1",
  "assets/js/data/lessons/js-06.js": "f5e4287b1263909213cef9fb0c5bc0b08954b31d",
  "assets/js/data/lessons/js-07.js": "5a4975ace9931e6cdf6fa34bd5ab791b88705a77",
  "assets/js/data/lessons/js-08.js": "1fedc1d067ff64f55c2c1f45a6e3edbd328e8cc4",
  "assets/js/data/lessons/js-09.js": "2aa955647299bac0868ff3982e9553a56f0308a5",
  "assets/js/data/lessons/js-10.js": "ac57ca7262e65d8864232c4842dea11a65efa5c3",
  "assets/js/data/lessons/js-11.js": "97e0595f796c76684a85a1f77a5b9191416e3e7b",
  "assets/js/data/lessons/js-12.js": "cc08818518947902d4cdc1dc3723c6698a3c80e6",
  "assets/js/data/lessons/js-13.js": "f44ee2b64061dfe1c589006344a7909048f1808f",
  "assets/js/data/lessons/js-14.js": "b3c0daa634aecf19660c87afa929eddaa07062ef",
  "assets/js/data/lessons/js-15.js": "69d9b094fa9c46036ce47c8882efbaa2f5afa850",
  "assets/js/data/lessons/js-16.js": "9e101756a340d01ec5f5faf4c86a3c75fe9e9a1e",
  "assets/js/data/lessons/js-17.js": "c7b07a8dd2d7bc94dcc9892b30e3f9f64461de8b",
  "assets/js/data/lessons/js-18.js": "849b755bc34129b84d87c694549fe58d4daaca48",
  "assets/js/data/lessons/js-19.js": "885a481999262a856f2e0c78fb569d85b567d059",
  "assets/js/data/quiz-feedback.js": "bee55f61d063e929a7f45fa5dea63041de20574d",
  "assets/js/editor/editor-history.js": "76ac175ee248e2bf732b833ddd94519466217347",
  "assets/js/editor/js-runner.js": "1f095239b0a725cf0324955c544244a5da82f5cf",
  "assets/js/editor/lesson-media.js": "3b2c126a499bb160ab23ce4a3f093f1c5c8e5b35",
  "assets/js/editor/preflight-frame.js": "48c14e781e6249e5d73bc4e45334d4c3972e2a56",
  "assets/js/editor/preflight-worker.js": "a82bdea368e18d3e7ad402fcb5007ed331dee7cb",
  "assets/js/editor/runner-frame.js": "0e8d306ca6fe5a05d5dc0492142d6b717de3c51e",
  "assets/js/editor/workspace.js": "bdfc4aeb5eec878b147dbd1b066cca3665454330",
  "assets/js/pages/catalog.js": "1a447c133a4cfe43488f1b1ea117b5a07b93a92f",
  "assets/js/pages/certificate.js": "98cebfece13abe947bdc7ae6ce3cdd2958f973c9",
  "assets/js/pages/challenge.js": "341b40e73671d8ca039563ee67b8508cf896209a",
  "assets/js/pages/course.js": "88d365df2be6ea09f470c8755c0c2b6053750a38",
  "assets/js/pages/home.js": "d4b0609b8b70e094e6e8a8e4c10a524a60d98002",
  "assets/js/pages/lesson.js": "0a4dfb7f3f000bc7f784a1a50307796fb1ea3548",
  "assets/js/pages/not-found.js": "b0183bf434b3fc4944d3511a03a6da362ec19829",
  "assets/js/pages/offline.js": "69c4d565097049936463e89122ad48f9980a6eb1",
  "assets/js/pages/practice.js": "3381cd5349a7381c640a3963814f32ba2652b6d2",
  "assets/js/pages/progress.js": "d1a2f491dc0c1321edafeedb875e4d89de79f9ec",
  "assets/js/pages/project.js": "afdda9fdb3d0b6d167f7041c6da02a63af04b36a",
  "assets/js/pages/projects.js": "ebbe64340bcd6a85542e3d818efe2e26e7617fbb",
  "catalog.html": "f7084cf0bdced902d52ab58828305d09b96dcf3e",
  "certificate.html": "2c4fbd7e78dcced59d62513bcec4a3f4a82aec9e",
  "challenge.html": "7f71c5ce1d3aa20448632aefd502e609c4120676",
  "course-css.html": "1f230518026b2415c9473527af0ac3ae7e8899ef",
  "course-html.html": "69b3943470835958910657fe3d51b945ceee7a4f",
  "course-js.html": "b797dac0b6baf211ad0a1f88bcc469eda01cce64",
  "course.html": "19e4ecbd351da3357de5fca90eb2b9b901a3eb75",
  "favicon.svg": "e7e496423b1646585196e10d8c99353cb657e4d0",
  "guides/your-own-website.html": "655e9eeaa40495740861b53d82c329e93e2bd889",
  "index.html": "534b312b43846a07a1902986f6218136771b8a47",
  "lesson.html": "29974555aaf6f0f15751efeece952aeee3efb938",
  "lessons/css-01.html": "d9af1a17166ce08a8eaf9a32d9d49fd7d7719b95",
  "lessons/css-02.html": "36af34f6f35a02fab085bea9efc39b64add97851",
  "lessons/css-03.html": "0d7254d1e94832bde8a9cf2dbdc4538a427644c9",
  "lessons/css-04.html": "1621d80cf6a7d502042e0c7dd4cb9e310daa6926",
  "lessons/css-05.html": "3e240917991ee1e6e79c45a570498779ca8751a8",
  "lessons/css-06.html": "862404fa496ff915ca8e9d6afb1d0a6d47cfe380",
  "lessons/css-07.html": "1b13d59061da9049e043ac76dc42c5a0d6e4cfd1",
  "lessons/css-08.html": "2f7df9bd0f94fdb2fda17349dac7e1560ba6ae6c",
  "lessons/css-09.html": "91acfe301bf0be541a0a3f7cef77a0afc5f99fc3",
  "lessons/css-10.html": "3bafc8d1c73effccc1d8c3a1b6437dfcb75579e8",
  "lessons/css-11.html": "50091e7b84707f17d21fb0754350b4534bd286a0",
  "lessons/css-12.html": "829c12cc9efab804d69ff247acd23bcb0ddfa9c0",
  "lessons/css-13.html": "19c94a802caa3ef417411304867c98943ea21f0c",
  "lessons/css-14.html": "72addeb30069d2cecde1a8591aad7e7efd263cff",
  "lessons/css-15.html": "b35de437496137e8af42ad97840e62dd034e17b3",
  "lessons/css-16.html": "e35ff0732905eda891d7022304ab85262e649d31",
  "lessons/css-17.html": "7ea518f168c57fd842964045b24f30ce925291a2",
  "lessons/css-18.html": "09e13788efd22d9a3dc3d882811b901029dbcee3",
  "lessons/css-19.html": "f148cb74426eeb980e2dadebdfb1e74d90023568",
  "lessons/html-01.html": "baf542495e1b4a694b9b58a062f7c94a8d624377",
  "lessons/html-02.html": "5c128aa5dc49be405507d0889b7f4cf788bdd637",
  "lessons/html-03.html": "79f68f8fae9f5f49605e99a6813a839780252fc3",
  "lessons/html-04.html": "8b39f3b4d71cea7a9d28e6b8f7ac366e0ae10dd2",
  "lessons/html-05.html": "39d961c353256b5b5b67966aac3c0db39a265f67",
  "lessons/html-06.html": "5c4e9f567d789a1fa8f3c5e04e2fcdf6e3ddc5aa",
  "lessons/html-07.html": "53ea2e60f21078eed26c7b7127c096d8e3109123",
  "lessons/html-08.html": "6f3230e7ccdc8845ccb405039b166b020460e236",
  "lessons/html-09.html": "b98551b9a6f6b3447a78a460eb30ee89ca2aef23",
  "lessons/html-10.html": "10b2c2deefb121685d9755f6c20077b1f6384073",
  "lessons/html-11.html": "8d1d9b44236278878eb096385ab329f78850944b",
  "lessons/html-12.html": "f11cf1eee432bfae4b7db5753444c287d4e6f188",
  "lessons/html-13.html": "26b0ed55692046e617e66491ebbbed63a56875ac",
  "lessons/html-14.html": "367cd5260977c17c5bb664c08dfe6fcd3c864f91",
  "lessons/html-15.html": "dda5e8f4cae8f3d106c18fec9afca3adcf80c33f",
  "lessons/html-16.html": "d142017a455be1f311581bee449c89ed690d777e",
  "lessons/html-17.html": "19b5c747688db81943b5a9d9cfb6646ab1c5cd81",
  "lessons/html-18.html": "4b22a8fa31853d4e1e95ea6a9e1a96fcbe5a61c2",
  "lessons/html-19.html": "bf3883a6a00047b73c9ed0197556781591db0996",
  "lessons/html-20.html": "5f6ca0b7c0001015381429570d711da60cca65a8",
  "lessons/html-21.html": "252661434ca2963253df593adfe2a12ec9a30b54",
  "lessons/html-22.html": "f1e1dac7d8a0fdd2fdb4b2c0025786503c8acaba",
  "lessons/html-23.html": "31fcf562e5e2af0ef72ffb6b871c15284182b22f",
  "lessons/html-24.html": "51fb452e14926f3261336699143717b77f66f798",
  "lessons/html-25.html": "8a0bacfd1978e91cb48320cbae918560d2629c20",
  "lessons/html-26.html": "b184a1bdbb4b4bfef07f158837b4c29fc035aee4",
  "lessons/html-27.html": "2321c7c54b6cbef92f14fd9f2b7bd1977c28f656",
  "lessons/html-28.html": "475fec164aaa559479e23817b9f03443266ced9d",
  "lessons/html-29.html": "f1a1954ef1de6e676739d256afc86bc5a72d5ba1",
  "lessons/html-30.html": "adde89eb1c66f8d872c9edc90da62410eb124bbc",
  "lessons/html-31.html": "3b421e776784363fb13a3449f3953a184553423f",
  "lessons/html-32.html": "7b8e870675140ab80337e1552632e70e0def4826",
  "lessons/js-01.html": "b72f094260d0ad86ca8f182135680185ce8d339a",
  "lessons/js-02.html": "9eeaf2a0fae9eb726968c6401f94c48d3684c079",
  "lessons/js-03.html": "a0ed8d0fe75df919ec3c7efa074a1878b6e1c74b",
  "lessons/js-04.html": "3a0c56ce56795624a9ad0552ccd563b23fbecf11",
  "lessons/js-05.html": "20335df1d120a80d7ea9cd35832e05c1ce1e3eae",
  "lessons/js-06.html": "e725917c48b58ad741515bd5360851947cf4a626",
  "lessons/js-07.html": "d0b3ce759dfdc16ba7fbb97577e62fe74284be22",
  "lessons/js-08.html": "52e3d0c426823cc162d66d7f08770582c1f4bc20",
  "lessons/js-09.html": "9f61283ee41dac608be4cb8a470406ebacea7f1d",
  "lessons/js-10.html": "148c29aed7256fc50ec559f135ca58cf9f34c9ac",
  "lessons/js-11.html": "9dd6acb65678c0bc5ed34b2ebbaee22c628e09ba",
  "lessons/js-12.html": "eab5650254cbb026d530bf9fa843139f6da6eb68",
  "lessons/js-13.html": "c3d9fa351fae7ae0bf742fc69c20a505f775b8cb",
  "lessons/js-14.html": "d14bd34f05e3195b45285a5796dab049beb4a9fb",
  "lessons/js-15.html": "a76f7a4b9d1408554a84cde15d206434e71a01e7",
  "lessons/js-16.html": "e9cf4a67d3c0a1cbe56be5773aa3edba16df0876",
  "lessons/js-17.html": "c10c722be3b1189af034da4d186310441a915ef2",
  "lessons/js-18.html": "5460c18f0ee3f15f8d993ffa1e1937f2a48f3ac2",
  "lessons/js-19.html": "918d45b9e7fedf273950a2cae42ce37847fda784",
  "notes/field-notes.html": "246195a0b047299027ebc14bb33a1ffa5ddb6cf9",
  "offline.html": "85c5671e02457195ff7c94d5c41a4b305fcf434f",
  "practice.html": "7514364047b15ba5c8ac64b70c020790e2d3c26c",
  "privacy.html": "5fac81c5e2ddcd02f3c7b7fc0fe1611483be38d7",
  "progress.html": "cd4020cd25c577f05bd43d1c0de4bab76c995531",
  "project.html": "a42b4421371ba646c676f93dcc37599ee7828c2b",
  "projects.html": "2aa82d3bc36f057ed2eea40fbbab954ec06154a1"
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
  // Git blob ID = hash of "blob <byte length>\\0" followed by file bytes.
  // SHA-1 here is Git's existing content identifier, not a security primitive.
  const prefix = new TextEncoder().encode('blob ' + bytes + '\0');
  const joined = new Uint8Array(prefix.length + bytes);
  joined.set(prefix);
  let offset = prefix.length;
  for (const chunk of chunks) {
    joined.set(chunk, offset);
    offset += chunk.byteLength;
  }
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-1', joined));
  return Array.from(digest, (byte) => byte.toString(16).padStart(2, '0')).join('') === expected;
}

// A length header alone is not a decoded-body budget. Count a clone's
// streamed bytes, retaining the original response for the requesting page.
async function cacheableResponse(response, url) {
  if (!eligibleResponse(response, url) || !response.body) return false;
  const path = releasePath(url);
  const expected = path && RELEASE_HASHES[path];
  if (!expected && !PUBLIC_MEDIA.has(url.pathname)) return false;
  const reader = response.clone().body.getReader();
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
      if (bytes > resourceBudget(url)) {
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
