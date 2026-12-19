/* HIRAYA v7 — Synchronized Map Registry (All 5 Maps) & Asset Manifest */
(function () {
  "use strict";
  window.HIRAYA_MAPS = {
  "bedroom": {
    "id": "bedroom",
    "name": "Silid-Tulugan",
    "mapImage": "dist/assets/bedroom/room-painting.jpg",
    "width": 1344,
    "height": 756,
    "surface": "wood",
    "spawn": {
      "x": 783,
      "y": 555,
      "dir": 0
    },
    "walk": [
      [
        384,
        396,
        1192,
        678
      ],
      [
        718,
        668,
        848,
        742
      ],
      [
        340,
        594,
        410,
        650
      ],
      [
        188,
        476,
        354,
        664
      ]
    ],
    "block": [
      [
        380,
        390,
        536,
        562
      ],
      [
        474,
        340,
        666,
        444
      ],
      [
        890,
        340,
        1200,
        464
      ],
      [
        1054,
        468,
        1205,
        686
      ],
      [
        130,
        465,
        215,
        565
      ],
      [
        135,
        588,
        244,
        674
      ]
    ],
    "occluders": [
      {
        "id": "bed_bottom",
        "key": "occ_bed_bottom",
        "x": 110,
        "y": 674,
        "w": 1124,
        "h": 82,
        "sortY": 742,
        "fadeOnOverlap": false
      },
      {
        "id": "bed_tv",
        "key": "occ_bed_tv",
        "x": 382,
        "y": 396,
        "w": 152,
        "h": 164,
        "sortY": 558,
        "fadeOnOverlap": false
      },
      {
        "id": "bed_shelf",
        "key": "occ_bed_shelf",
        "x": 1054,
        "y": 462,
        "w": 152,
        "h": 218,
        "sortY": 676,
        "fadeOnOverlap": false
      }
    ],
    "npcs": [],
    "exits": [
      {
        "rect": [
          714,
          704,
          854,
          756
        ],
        "to": "dapithapon",
        "tx": 348,
        "ty": 442,
        "dir": 0
      }
    ],
    "lights": [
      {
        "x": 760,
        "y": 315,
        "r": 215,
        "color": "rgba(255, 218, 130, 0.24)",
        "flicker": 0.04
      }
    ],
    "hotspots": [
      {
        "id": "capiz",
        "label": "Bintanang Capiz",
        "type": "inspect",
        "x": 758,
        "y": 360,
        "ax": 758,
        "ay": 425,
        "r": 90,
        "text": "Tumatagos ang gintong sinag ng hapon sa lumang capiz. Dinig mula rito ang mahinang huni ng hangin mula sa direksyon ng Balete."
      },
      {
        "id": "bed",
        "label": "Matulog / Magpahinga: Papag at Banig",
        "type": "bed",
        "x": 1030,
        "y": 405,
        "ax": 965,
        "ay": 492,
        "r": 105,
        "text": "Papag at banig ninyong magkapatid na sina Lakan at Tala. Gusto mo bang matulog para laktawan ang araw at maibalik nang buo ang HP at MP?"
      },
      {
        "id": "desk",
        "label": "Mesa, Bentilador at Radyo",
        "type": "inspect",
        "x": 565,
        "y": 375,
        "ax": 615,
        "ay": 468,
        "r": 98,
        "grantsItem": "notebook",
        "text": "Bukás ang lumang kuwaderno ni Lola! Nakasulat dito ang lihim ng tatlong batong Baybayin: 'I. Hangin → II. Liwanag → III. Alaala.' Kinuha mo ang Kuwaderno ng Baybayin!"
      },
      {
        "id": "tv",
        "label": "Lumang TV at Mga Kahon",
        "type": "inspect",
        "x": 455,
        "y": 495,
        "ax": 565,
        "ay": 520,
        "r": 95,
        "text": "Lumang CRT na inayos noon ni Mang Kardo. Sa tabi nito ay mga kahon ng lumang mapa at piyesa ng transistor."
      },
      {
        "id": "altar",
        "label": "Altar at Rosaryo",
        "type": "inspect",
        "x": 445,
        "y": 340,
        "ax": 560,
        "ay": 458,
        "r": 95,
        "text": "Tahimik na sulok na may maliit na poon at rosaryo. Paalala ni Lola na laging magbantayan kayong magkapatid kapag gumagabi na."
      },
      {
        "id": "shelf",
        "label": "Aparador at Basket",
        "type": "inspect",
        "x": 1125,
        "y": 565,
        "ax": 1026,
        "ay": 575,
        "r": 95,
        "text": "Patong-patong na mga lumang aklat ng alamat, baunan, at bagong labang damit sa basket."
      },
      {
        "id": "bath",
        "label": "Banyo (Lababo at Timba)",
        "type": "inspect",
        "x": 200,
        "y": 550,
        "ax": 270,
        "ay": 545,
        "r": 105,
        "text": "Malamig ang asul na tiles ng banyo. Punô na ng malinaw na tubig ang timba at may nakahandang tabo sa gilid."
      },
      {
        "id": "door",
        "label": "Lumabas sa Dapithapon",
        "type": "exit",
        "x": 783,
        "y": 715,
        "ax": 783,
        "ay": 700,
        "r": 85,
        "to": "dapithapon",
        "tx": 348,
        "ty": 442,
        "dir": 0
      }
    ],
    "coins": [
      {
        "id": "coin_bed_1",
        "x": 962,
        "y": 568,
        "val": 5
      }
    ]
  },
  "dapithapon": {
    "id": "dapithapon",
    "name": "Dapithapon District",
    "mapImage": "dist/assets/dusk/dapithapon-map.jpg",
    "width": 1344,
    "height": 756,
    "surface": "asphalt",
    "spawn": {
      "x": 348,
      "y": 442,
      "dir": 0
    },
    "walk": [
      [
        56,
        392,
        1338,
        608
      ],
      [
        316,
        376,
        382,
        412
      ],
      [
        822,
        124,
        930,
        412
      ],
      [
        808,
        118,
        944,
        168
      ],
      [
        616,
        374,
        682,
        412
      ]
    ],
    "block": [
      [
        486,
        376,
        576,
        414
      ],
      [
        716,
        376,
        824,
        414
      ],
      [
        944,
        376,
        1054,
        414
      ],
      [
        718,
        434,
        772,
        470
      ],
      [
        398,
        400,
        446,
        436
      ],
      [
        580,
        376,
        614,
        404
      ],
      [
        684,
        376,
        712,
        404
      ]
    ],
    "occluders": [
      {
        "id": "dusk_fg",
        "key": "occ_dusk_fg",
        "x": 0,
        "y": 602,
        "w": 1344,
        "h": 154,
        "sortY": 638,
        "fadeOnOverlap": false
      },
      {
        "id": "dusk_awning",
        "key": "occ_dusk_awning",
        "x": 520,
        "y": 268,
        "w": 275,
        "h": 74,
        "sortY": 395,
        "fadeOnOverlap": true,
        "fadeAlpha": 0.65
      }
    ],
    "npcs": [
      {
        "id": "mang_kardo",
        "name": "Mang Kardo",
        "sheetKey": "mangKardo",
        "x": 1126,
        "y": 398,
        "size": 118,
        "idleSpeed": 1.35,
        "kind": "human"
      },
      {
        "id": "bantay",
        "name": "Bantay",
        "sheetKey": "bantay",
        "x": 422,
        "y": 424,
        "size": 84,
        "idleSpeed": 1.6,
        "kind": "dog"
      }
    ],
    "exits": [
      {
        "rect": [
          316,
          372,
          382,
          396
        ],
        "to": "bedroom",
        "tx": 783,
        "ty": 660,
        "dir": 3
      },
      {
        "rect": [
          1308,
          405,
          1344,
          608
        ],
        "to": "balete",
        "tx": 78,
        "ty": 472,
        "dir": 2
      },
      {
        "rect": [
          618,
          372,
          680,
          396
        ],
        "to": "shop",
        "tx": 672,
        "ty": 594,
        "dir": 3
      }
    ],
    "lights": [
      {
        "x": 96,
        "y": 425,
        "r": 155,
        "color": "rgba(255, 198, 96, 0.24)",
        "flicker": 0.05
      },
      {
        "x": 1248,
        "y": 425,
        "r": 155,
        "color": "rgba(255, 198, 96, 0.24)",
        "flicker": 0.05
      },
      {
        "x": 665,
        "y": 315,
        "r": 185,
        "color": "rgba(255, 195, 100, 0.26)",
        "flicker": 0.03
      },
      {
        "x": 1178,
        "y": 290,
        "r": 145,
        "color": "rgba(255, 205, 110, 0.24)",
        "flicker": 0.06
      }
    ],
    "puddles": [
      {
        "x": 245,
        "y": 566,
        "w": 68,
        "h": 18
      },
      {
        "x": 778,
        "y": 474,
        "w": 84,
        "h": 20
      },
      {
        "x": 1055,
        "y": 590,
        "w": 74,
        "h": 18
      }
    ],
    "companionAnchor": {
      "x": 745,
      "y": 458
    },
    "hotspots": [
      {
        "id": "house_door",
        "label": "Pumasok sa Silid-Tulugan",
        "type": "exit",
        "x": 348,
        "y": 378,
        "ax": 348,
        "ay": 398,
        "r": 65,
        "to": "bedroom",
        "tx": 783,
        "ty": 660,
        "dir": 3
      },
      {
        "id": "bantay_dog",
        "label": "Himashimasin: Bantay",
        "type": "talk",
        "x": 422,
        "y": 424,
        "ax": 422,
        "ay": 462,
        "r": 80,
        "npcId": "bantay",
        "speaker": "Bantay",
        "wx": 422,
        "wy": 365,
        "pitch": 620,
        "dialogueId": "bantay"
      },
      {
        "id": "tindang_luz_door",
        "label": "Pumasok: Tindang Luz (Merienda)",
        "type": "exit",
        "x": 648,
        "y": 382,
        "ax": 648,
        "ay": 416,
        "r": 78,
        "to": "shop",
        "tx": 672,
        "ty": 594,
        "dir": 3
      },
      {
        "id": "mang_kardo",
        "label": "Usap: Mang Kardo",
        "type": "talk",
        "x": 1126,
        "y": 390,
        "ax": 1126,
        "ay": 442,
        "r": 100,
        "npcId": "mang_kardo",
        "speaker": "Mang Kardo",
        "wx": 1126,
        "wy": 292,
        "pitch": 310,
        "dialogueId": "mang_kardo"
      },
      {
        "id": "companion",
        "label": "Usap",
        "type": "talk",
        "x": 745,
        "y": 452,
        "ax": 745,
        "ay": 498,
        "r": 85,
        "isCompanion": true,
        "wx": 745,
        "wy": 360,
        "dialogueId": "companion"
      },
      {
        "id": "stairs_overlook",
        "label": "Suriin: Hagdanan sa Itaas",
        "type": "talk",
        "x": 876,
        "y": 128,
        "ax": 876,
        "ay": 145,
        "r": 72,
        "wx": 876,
        "wy": 110,
        "dialogueId": "stairs_overlook"
      },
      {
        "id": "east_gate",
        "label": "Patungong Balete →",
        "type": "exit",
        "x": 1320,
        "y": 505,
        "ax": 1310,
        "ay": 505,
        "r": 80,
        "to": "balete",
        "tx": 78,
        "ty": 472,
        "dir": 2
      }
    ],
    "coins": [
      {
        "id": "coin_dusk_1",
        "x": 168,
        "y": 462,
        "val": 5
      },
      {
        "id": "coin_dusk_2",
        "x": 876,
        "y": 152,
        "val": 5
      }
    ]
  },
  "shop": {
    "id": "shop",
    "name": "Tindang Luz",
    "mapImage": "dist/assets/shop/tindang-luz-interior.jpg",
    "width": 1344,
    "height": 756,
    "surface": "wood",
    "spawn": {
      "x": 672,
      "y": 594,
      "dir": 3
    },
    "walk": [
      [
        282,
        444,
        1006,
        618
      ],
      [
        870,
        366,
        946,
        456
      ],
      [
        612,
        610,
        736,
        668
      ]
    ],
    "block": [
      [
        296,
        418,
        366,
        474
      ],
      [
        946,
        350,
        1060,
        472
      ],
      [
        936,
        548,
        1060,
        635
      ]
    ],
    "occluders": [
      {
        "id": "shop_counter",
        "key": "occ_shop_counter",
        "x": 266,
        "y": 336,
        "w": 602,
        "h": 102,
        "sortY": 436,
        "fadeOnOverlap": false
      },
      {
        "id": "shop_bottom",
        "key": "occ_shop_bottom",
        "x": 210,
        "y": 622,
        "w": 924,
        "h": 64,
        "sortY": 676,
        "fadeOnOverlap": false
      }
    ],
    "npcs": [
      {
        "id": "aling_luz",
        "name": "Aling Luz",
        "sheetKey": "alingLuz",
        "x": 608,
        "y": 402,
        "size": 118,
        "idleSpeed": 1.15,
        "kind": "human"
      }
    ],
    "exits": [
      {
        "rect": [
          612,
          636,
          736,
          678
        ],
        "to": "dapithapon",
        "tx": 648,
        "ty": 438,
        "dir": 0
      }
    ],
    "lights": [
      {
        "x": 470,
        "y": 240,
        "r": 210,
        "color": "rgba(255, 206, 110, 0.25)",
        "flicker": 0.03
      },
      {
        "x": 790,
        "y": 240,
        "r": 195,
        "color": "rgba(255, 208, 118, 0.22)",
        "flicker": 0.04
      }
    ],
    "coins": [
      {
        "id": "coin_shop_1",
        "x": 906,
        "y": 414,
        "val": 5
      }
    ],
    "hotspots": [
      {
        "id": "luz_counter",
        "label": "Bili ng Merienda / Usap: Aling Luz",
        "type": "talk",
        "x": 608,
        "y": 408,
        "ax": 608,
        "ay": 468,
        "r": 115,
        "npcId": "aling_luz",
        "speaker": "Aling Luz",
        "wx": 608,
        "wy": 310,
        "pitch": 440,
        "dialogueId": "shop_aling_luz"
      },
      {
        "id": "shop_halohalo",
        "label": "Suriin: Halo-Halo Corner",
        "type": "inspect",
        "x": 815,
        "y": 395,
        "ax": 815,
        "ay": 468,
        "r": 95,
        "text": "Lumang pangkaskas ng yelo at mga garapon ng minatamis na saging, kaong, at ube! Nakakapagpalakas ng Kislap ang Espesyal na Halo-Halo ni Aling Luz."
      },
      {
        "id": "shop_chiller",
        "label": "Suriin: Malamig na Chiller",
        "type": "inspect",
        "x": 906,
        "y": 335,
        "ax": 906,
        "ay": 398,
        "r": 90,
        "text": "Punong-puno ng malamig na soda at buko juice. Ramdam ang lamig kahit nasa labas ka pa ng salamin."
      },
      {
        "id": "shop_exit",
        "label": "Lumabas sa Dapithapon",
        "type": "exit",
        "x": 672,
        "y": 644,
        "ax": 672,
        "ay": 632,
        "r": 78,
        "to": "dapithapon",
        "tx": 648,
        "ty": 438,
        "dir": 0
      }
    ]
  },
  "balete": {
    "id": "balete",
    "name": "Sa Kabila ng Balete",
    "mapImage": "dist/assets/balete/balete-map.jpg",
    "width": 1344,
    "height": 756,
    "surface": "dirt",
    "spawn": {
      "x": 78,
      "y": 472,
      "dir": 2
    },
    "walk": [
      [
        0,
        426,
        250,
        514
      ],
      [
        138,
        294,
        306,
        456
      ],
      [
        176,
        454,
        962,
        558
      ],
      [
        456,
        546,
        668,
        728
      ],
      [
        860,
        428,
        985,
        518
      ],
      [
        952,
        414,
        1246,
        474
      ],
      [
        1234,
        412,
        1336,
        488
      ]
    ],
    "block": [
      [
        420,
        436,
        756,
        476
      ]
    ],
    "occluders": [
      {
        "id": "balete_canopy",
        "key": "occ_balete_canopy",
        "x": 290,
        "y": 20,
        "w": 640,
        "h": 375,
        "sortY": 486,
        "fadeOnOverlap": true,
        "fadeAlpha": 0.66
      },
      {
        "id": "balete_fence",
        "key": "occ_balete_fence",
        "x": 110,
        "y": 535,
        "w": 825,
        "h": 73,
        "sortY": 572,
        "fadeOnOverlap": false
      },
      {
        "id": "balete_bridge",
        "key": "occ_balete_bridge",
        "x": 955,
        "y": 456,
        "w": 285,
        "h": 48,
        "sortY": 480,
        "fadeOnOverlap": false
      }
    ],
    "npcs": [],
    "exits": [
      {
        "rect": [
          0,
          420,
          32,
          518
        ],
        "to": "dapithapon",
        "tx": 1248,
        "ty": 505,
        "dir": 1
      }
    ],
    "lights": [
      {
        "x": 210,
        "y": 255,
        "r": 165,
        "color": "rgba(255, 224, 130, 0.22)",
        "flicker": 0.05
      },
      {
        "x": 615,
        "y": 315,
        "r": 190,
        "color": "rgba(180, 232, 170, 0.14)",
        "flicker": 0.04
      }
    ],
    "stones": [
      {
        "idx": 0,
        "roman": "I",
        "name": "Bato ng Hangin",
        "x": 142,
        "y": 268,
        "ax": 168,
        "ay": 344
      },
      {
        "idx": 1,
        "roman": "II",
        "name": "Bato ng Liwanag",
        "x": 210,
        "y": 225,
        "ax": 218,
        "ay": 326
      },
      {
        "idx": 2,
        "roman": "III",
        "name": "Bato ng Alaala",
        "x": 298,
        "y": 268,
        "ax": 276,
        "ay": 344
      }
    ],
    "hotspots": [
      {
        "id": "west_exit",
        "label": "← Balik sa Dapithapon",
        "type": "exit",
        "x": 16,
        "y": 470,
        "ax": 20,
        "ay": 470,
        "r": 72,
        "to": "dapithapon",
        "tx": 1248,
        "ty": 505,
        "dir": 1
      },
      {
        "id": "stone_0",
        "label": "Batong Baybayin I (Hangin)",
        "type": "talk",
        "x": 142,
        "y": 295,
        "ax": 168,
        "ay": 344,
        "r": 85,
        "speaker": "Bato ng Hangin (I)",
        "wx": 142,
        "wy": 210,
        "pitch": 460,
        "dialogueId": "stone_0"
      },
      {
        "id": "stone_1",
        "label": "Batong Baybayin II (Liwanag)",
        "type": "talk",
        "x": 210,
        "y": 265,
        "ax": 218,
        "ay": 326,
        "r": 85,
        "speaker": "Bato ng Liwanag (II)",
        "wx": 210,
        "wy": 175,
        "pitch": 500,
        "dialogueId": "stone_1"
      },
      {
        "id": "stone_2",
        "label": "Batong Baybayin III (Alaala)",
        "type": "talk",
        "x": 298,
        "y": 295,
        "ax": 276,
        "ay": 344,
        "r": 85,
        "speaker": "Bato ng Alaala (III)",
        "wx": 298,
        "wy": 210,
        "pitch": 540,
        "dialogueId": "stone_2"
      },
      {
        "id": "balete_tree",
        "label": "Suriin: Puno ng Balete",
        "type": "talk",
        "x": 610,
        "y": 440,
        "ax": 610,
        "ay": 504,
        "r": 105,
        "speaker": "Sinaunang Balete",
        "wx": 610,
        "wy": 340,
        "pitch": 260,
        "dialogueId": "balete_tree"
      },
      {
        "id": "rails",
        "label": "Suriin: Lumang Riles",
        "type": "talk",
        "x": 562,
        "y": 660,
        "ax": 562,
        "ay": 650,
        "r": 90,
        "wx": 562,
        "wy": 575,
        "dialogueId": "rails"
      },
      {
        "id": "bridge",
        "label": "Suriin: Tulay sa Sapa",
        "type": "talk",
        "x": 1095,
        "y": 444,
        "ax": 1095,
        "ay": 444,
        "r": 90,
        "wx": 1095,
        "wy": 360,
        "dialogueId": "bridge"
      }
    ],
    "coins": [
      {
        "id": "coin_bal_1",
        "x": 562,
        "y": 636,
        "val": 5
      },
      {
        "id": "coin_bal_2",
        "x": 1272,
        "y": 448,
        "val": 5
      }
    ]
  },
  "diwata_station": {
    "id": "diwata_station",
    "name": "Lubog na Riles ng Diwata",
    "mapImage": "dist/assets/diwata_station/station-map.jpg",
    "width": 1344,
    "height": 756,
    "surface": "stone",
    "spawn": {
      "x": 195,
      "y": 412,
      "dir": 2
    },
    "walk": [
      [
        98,
        328,
        1136,
        492
      ],
      [
        1116,
        354,
        1184,
        466
      ]
    ],
    "block": [
      [
        334,
        300,
        386,
        344
      ],
      [
        534,
        300,
        586,
        344
      ],
      [
        294,
        454,
        350,
        492
      ]
    ],
    "occluders": [
      {
        "id": "ch2_gantry",
        "key": "occ_ch2_gantry",
        "x": 285,
        "y": 155,
        "w": 405,
        "h": 190,
        "sortY": 346,
        "fadeOnOverlap": true,
        "fadeAlpha": 0.72
      },
      {
        "id": "ch2_fg",
        "key": "occ_ch2_fg",
        "x": 0,
        "y": 502,
        "w": 1344,
        "h": 254,
        "sortY": 518,
        "fadeOnOverlap": false
      }
    ],
    "npcs": [],
    "exits": [
      {
        "rect": [
          96,
          342,
          146,
          444
        ],
        "to": "balete",
        "tx": 610,
        "ty": 512,
        "dir": 0
      }
    ],
    "lights": [
      {
        "x": 119,
        "y": 346,
        "r": 210,
        "color": "rgba(255, 224, 128, 0.30)",
        "flicker": 0.05
      },
      {
        "x": 408,
        "y": 248,
        "r": 110,
        "color": "rgba(255, 214, 110, 0.22)",
        "flicker": 0.04
      },
      {
        "x": 506,
        "y": 248,
        "r": 110,
        "color": "rgba(255, 214, 110, 0.22)",
        "flicker": 0.04
      },
      {
        "x": 656,
        "y": 244,
        "r": 110,
        "color": "rgba(255, 214, 110, 0.22)",
        "flicker": 0.04
      },
      {
        "x": 1020,
        "y": 236,
        "r": 120,
        "color": "rgba(255, 214, 110, 0.24)",
        "flicker": 0.04
      },
      {
        "x": 1214,
        "y": 297,
        "r": 190,
        "color": "rgba(110, 238, 255, 0.26)",
        "flicker": 0.05
      }
    ],
    "coins": [
      {
        "id": "coin_ch2_1",
        "x": 615,
        "y": 362,
        "val": 8
      },
      {
        "id": "coin_ch2_2",
        "x": 925,
        "y": 462,
        "val": 8
      }
    ],
    "enemySpawns": [
      {
        "id": "wisp_1",
        "x": 495,
        "y": 412,
        "minX": 390,
        "maxX": 620,
        "hp": 60
      },
      {
        "id": "wisp_2",
        "x": 745,
        "y": 382,
        "minX": 635,
        "maxX": 875,
        "hp": 60
      },
      {
        "id": "wisp_3",
        "x": 965,
        "y": 436,
        "minX": 860,
        "maxX": 1075,
        "hp": 75
      }
    ],
    "hotspots": [
      {
        "id": "station_portal",
        "label": "← Balik sa Sa Kabila ng Balete",
        "type": "exit",
        "x": 119,
        "y": 388,
        "ax": 162,
        "ay": 405,
        "r": 84,
        "to": "balete",
        "tx": 610,
        "ty": 512,
        "dir": 0
      },
      {
        "id": "rail_lever",
        "label": "Hilahin: Lumang Rail Lever",
        "type": "talk",
        "x": 322,
        "y": 456,
        "ax": 322,
        "ay": 432,
        "r": 85,
        "speaker": "Lumang Rail Lever",
        "wx": 322,
        "wy": 385,
        "pitch": 340,
        "dialogueId": "rail_lever"
      },
      {
        "id": "diwata_altar",
        "label": "Suriin: Altar ng Diwata",
        "type": "talk",
        "x": 1210,
        "y": 365,
        "ax": 1152,
        "ay": 408,
        "r": 125,
        "speaker": "Diwata ng Balete",
        "wx": 1185,
        "wy": 270,
        "pitch": 580,
        "dialogueId": "diwata_altar"
      }
    ]
  }
};
  window.HIRAYA_ASSET_MANIFEST = {
    bedroom: "dist/assets/bedroom/room-painting.jpg",
    dapithapon: "dist/assets/dusk/dapithapon-map.jpg",
    shop: "dist/assets/shop/tindang-luz-interior.jpg",
    balete: "dist/assets/balete/balete-map.jpg",
    diwata_station: "dist/assets/diwata_station/station-map.jpg",
    title: "dist/assets/title/title-mural.jpg",
    lakan: "dist/assets/animation/lakan-sheet.png",
    tala: "dist/assets/animation/tala-sheet.png",
    lakanPortrait: "dist/assets/animation/lakan-portrait.png",
    talaPortrait: "dist/assets/animation/tala-portrait.png",
    alingLuz: "dist/assets/animation/aling-luz-sheet.png",
    alingLuzPortrait: "dist/assets/animation/aling-luz-portrait.png",
    mangKardo: "dist/assets/animation/mang-kardo-sheet.png",
    mangKardoPortrait: "dist/assets/animation/mang-kardo-portrait.png",
    bantay: "dist/assets/animation/bantay-sheet.png",
    bantayPortrait: "dist/assets/animation/bantay-portrait.png",
    diwataPortrait: "dist/assets/animation/diwata-portrait.png",
    alipato: "dist/assets/animation/alipato-sheet.png",
    occ_bed_bottom: "dist/assets/bedroom/occluders/bottom-wall.png",
    occ_bed_tv: "dist/assets/bedroom/occluders/tv-boxes.png",
    occ_bed_shelf: "dist/assets/bedroom/occluders/shelf-baskets.png",
    occ_dusk_fg: "dist/assets/dusk/occluders/street-foreground.png",
    occ_dusk_awning: "dist/assets/dusk/occluders/tindang-luz-awning.png",
    occ_shop_counter: "dist/assets/shop/occluders/shop-counter.png",
    occ_shop_bottom: "dist/assets/shop/occluders/shop-bottom-wall.png",
    occ_balete_canopy: "dist/assets/balete/occluders/balete-canopy.png",
    occ_balete_fence: "dist/assets/balete/occluders/foreground-fence.png",
    occ_balete_bridge: "dist/assets/balete/occluders/bridge-railing.png",
    occ_ch2_gantry: "dist/assets/diwata_station/occluders/lantern-gantry.png",
    occ_ch2_fg: "dist/assets/diwata_station/occluders/lower-water-fg.png"
  };
})();
