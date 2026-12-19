/* HIRAYA v7 — Dialogue Registry (Canon Siblings: Kuya Lakan & Bunso Tala, Time-Aware NPCs, Shop & Ch.1-2) */
(function () {
  "use strict";

  function timeGreeting(phase) {
    if (phase === "day") return "Magandang umaga";
    if (phase === "dusk") return "Magandang hapon";
    if (phase === "night") return "Magandang gabi";
    return "Gising pa pala kayo kahit hatinggabi na";
  }

  window.HirayaDialogue = {
    resolve: function (hotspot, state, heroMeta, callbacks) {
      var id = hotspot.dialogueId;
      var heroKey = state.hero === "lakan" ? "lakanPortrait" : "talaPortrait";
      var compKey = state.hero === "lakan" ? "talaPortrait" : "lakanPortrait";
      var greet = timeGreeting(state.timePhase);

      if (id === "bantay") {
        if (callbacks && callbacks.onPetDog) callbacks.onPetDog();
        var dogLine = state.timePhase === "midnight"
          ? "Aw! (Kahit hatinggabi na, gising pa rin si Bantay para bantayan kayong magkapatid!)"
          : "Aw! Aw! (Masayang kumakawag ang buntot ni Bantay sa inyong magkapatid habang nakatingin sa direksyon ng Balete!)";
        return {
          speaker: "Bantay",
          portraitKey: "bantayPortrait",
          pitch: 640,
          lines: [
            dogLine,
            "Mukhang ramdam ni Bantay ang liwanag sa silangan—at may nakakalat pang mga kumikinang na barya sa kalsada!"
          ]
        };
      }

      if (id === "shop_aling_luz") {
        state.talkedLuz = true;
        var openShopCb = (callbacks && callbacks.openShop) ? callbacks.openShop : null;
        if (!state.freePandesalGiven) {
          state.freePandesalGiven = true;
          if (callbacks && callbacks.grantItem) callbacks.grantItem("pandesal", "Libreng Mainit na Pandesal sa Bag mula kay Aling Luz!");
          return {
            speaker: "Aling Luz",
            portraitKey: "alingLuzPortrait",
            pitch: 440,
            onDone: openShopCb,
            lines: [
              greet + ", " + (state.hero === "lakan" ? "Lakan! Kumusta ang kapatid mong si Tala?" : "Tala! Kasama mo ba si Kuya Lakan mo?") + " Heto, libreng mainit na pandesal—inilagay ko na sa Bag mo!",
              "Kung may nakolekta kang Barya, may bagong gawa akong Taho, Halo-Halo, at Kapeng Barako para sa inyong magkapatid. Pili ka lang sa paninda ko!"
            ]
          };
        }
        return {
          speaker: "Aling Luz",
          portraitKey: "alingLuzPortrait",
          pitch: 440,
          onDone: openShopCb,
          lines: [
            state.ch2Cleared
              ? greet + "! Bayani na kayong magkapatid sa buong Dapithapon! Pili ka lang ng paborito mong merienda!"
              : greet + "! Lahat ng bibilhin mo ay diretsong mapupunta sa Bag mo—puwedeng kainin kahit nasa loob ka na ng Balete!"
          ]
        };
      }

      if (id === "mang_kardo") {
        state.talkedKardo = true;
        if (state.baleteOpened) {
          return {
            speaker: "Mang Kardo",
            portraitKey: "mangKardoPortrait",
            pitch: 310,
            lines: [
              greet + "! Aba'y tumino bigla ang signal ng lahat ng radyo ko nang mabuksan ninyong magkapatid ang lagusan ng Balete!",
              "Mag-ingat kayo sa Lubog na Riles—pindutin nang 3 beses ang Atake (⚔) para sa Extended Wave, at Kislap (✦) para mahilo ang mga Alipato!"
            ]
          };
        }
        if (!state.items.transistor) {
          if (callbacks && callbacks.grantItem) callbacks.grantItem("transistor", "Sirang Transistor sa Bag mula kay Mang Kardo!");
          return {
            speaker: "Mang Kardo",
            portraitKey: "mangKardoPortrait",
            pitch: 310,
            lines: [
              greet + "! Ayaw tumigil ng static nitong lumang radyo! Dalhin ninyong magkapatid itong sirang transistor—nasa Bag mo na!",
              "Naaalala ko ang lumang tugma ng barangay: 'Una ang Hangin (I), sunod ang Liwanag (II), panghuli ang Alaala (III).'"
            ]
          };
        }
        return {
          speaker: "Mang Kardo",
          portraitKey: "mangKardoPortrait",
          pitch: 310,
          lines: [
            "Gamitin mo ang transistor sa Bag mo at Kislap sa Balete: Una ang Hangin (I), sunod ang Liwanag (II), panghuli ang Alaala (III)!"
          ]
        };
      }

      if (id === "companion") {
        state.talkedCompanion = true;
        if (state.hero === "lakan") {
          var lateWarn = (state.timePhase === "night" || state.timePhase === "midnight")
            ? "Kuya Lakan, gabi na pala! Kung pagod ka na, puwede tayong bumalik sa kwarto at matulog sa papag para mag-umaga at bumalik ang lakas mo."
            : "Kuya Lakan! Pasok ka muna sa Tindang Luz para magbaon sa Bag ng Taho o Halo-Halo, o kausapin si Mang Kardo!";
          return {
            speaker: "Tala",
            portraitKey: compKey,
            pitch: 540,
            lines: state.baleteOpened
              ? [
                  "Kuya Lakan! Ang galing mo talaga—bukas na ang lagusan sa Balete patungong Lubog na Riles ng Diwata!",
                  "Magbaon muna tayo ng merienda sa Bag kay Aling Luz bago tayo lumusob, Kuya!"
                ]
              : [
                  lateWarn,
                  state.items.notebook
                    ? "Buti dala mo ang Kuwaderno ni Lola sa Bag! Mauna ka sa Balete, Kuya—susunod ako agad kapag nagbukas ang lagusan!"
                    : "Baka nasa ibabaw pa ng mesa sa silid-tulugan natin ang lumang Kuwaderno ni Lola, Kuya!"
                ]
          };
        }
        var lakanLate = (state.timePhase === "night" || state.timePhase === "midnight")
          ? "Tala, bunso—malalim na ang gabi! Siguraduhing may laman ang Bag mo, o umakyat muna sa kwarto at matulog sa papag para mag-umaga."
          : "Tala, bunso! Kanina pa kumikislap 'yang parol mo—ramdam nito ang mga batong Baybayin sa silangan.";
        return {
          speaker: "Lakan",
          portraitKey: compKey,
          pitch: 360,
          lines: state.baleteOpened
            ? [
                "Ang galing ng bunso ko! Bukas na ang lagusan ng Balete patungong Kabanata 2!",
                "Huwag kang mag-alala, Tala—laging nasa likod mo si Kuya Lakan. Bili muna tayo kay Aling Luz bago pumasok!"
              ]
            : [
                lakanLate,
                state.items.notebook
                  ? "Dala mo na ang Kuwaderno sa Bag! Subukan mo ang Kislap sa tamang ayos sa Balete—susunod si Kuya agad kapag sumindi ang lagusan!"
                  : "Silipin mo ang mesa sa kwarto natin para sa Kuwaderno ng Baybayin, bunso, o kausapin si Mang Kardo!"
              ]
        };
      }

      if (id === "stairs_overlook") {
        var viewLine = state.timePhase === "midnight"
          ? "Napakatahimik ng Dapithapon sa hatinggabi. Kumikinang lang ang mga alitaptap at ilaw-poste sa buong barangay."
          : state.timePhase === "night"
            ? "Buhay na ang mainit na dilaw na ilaw ng mga bahay sa gabi. Tanaw ang lumang riles sa silangan."
            : "Tanaw mula sa itaas na eskinita ang mga bubong ng barangay at ang lumang riles patungong Balete.";
        return {
          speaker: heroMeta[state.hero].name,
          portraitKey: heroKey,
          pitch: heroMeta[state.hero].voicePitch,
          lines: [viewLine]
        };
      }

      if (id === "stone_0") {
        return {
          speaker: "Bato ng Hangin (I)",
          portraitKey: "diwataPortrait",
          pitch: 460,
          lines: state.stones[0]
            ? ["Umiilaw na nang maamo ang unang ukit ng Baybayin — daloy ng Hangin."]
            : ["Ito ang Unang Bato (I — Hangin). Gamitin ang Kislap (K / Space / ✦) dito muna!"]
        };
      }
      if (id === "stone_1") {
        return {
          speaker: "Bato ng Liwanag (II)",
          portraitKey: "diwataPortrait",
          pitch: 500,
          lines: state.stones[1]
            ? ["Mainit at maliwanag ang pulso ng Ikalawang Bato (II — Liwanag)."]
            : [state.stones[0]
                ? "Gising na ang Hangin! Gamitin ang Kislap (✦) dito sa Bato ng Liwanag (II)!"
                : "Ito ang Ikalawang Bato (II — Liwanag). Kailangan munang gisingin ang Bato ng Hangin (I)!"]
        };
      }
      if (id === "stone_2") {
        return {
          speaker: "Bato ng Alaala (III)",
          portraitKey: "diwataPortrait",
          pitch: 540,
          lines: state.stones[2]
            ? ["Gising na ang Bato ng Alaala (III)—maririnig ang mahinang awit ng hangin."]
            : [state.stones[1]
                ? "Isa na lang! Gamitin ang Kislap (✦) dito sa Bato ng Alaala (III)!"
                : "Ito ang Ikatlong Bato (III — Alaala). Gisingin muna ang Hangin (I) at Liwanag (II)!"]
        };
      }

      if (id === "balete_tree") {
        var c = state.stones.filter(Boolean).length;
        if (c < 3) {
          return {
            speaker: "Sinaunang Balete",
            portraitKey: "diwataPortrait",
            pitch: 260,
            lines: [
              "Dama ang matandang tibok ng ugat sa ilalim ng lupa.",
              "Gisingin ang tatlong batong Baybayin sa tamang ayos (" + c + "/3): I. Hangin → II. Liwanag → III. Alaala."
            ]
          };
        }
        if (!state.finalePlayed && callbacks && callbacks.startFinale) {
          callbacks.startFinale();
          return null;
        }
        if (callbacks && callbacks.enterChapter2) {
          callbacks.enterChapter2();
          return null;
        }
        return {
          speaker: "Sinaunang Balete",
          portraitKey: "diwataPortrait",
          pitch: 260,
          lines: ["Bukas ang lagusan patungong Lubog na Riles ng Diwata!"]
        };
      }

      if (id === "rail_lever") {
        if (!state.ch2LeverPulled) {
          if (callbacks && callbacks.pullLever) callbacks.pullLever();
          return {
            speaker: heroMeta[state.hero].name,
            portraitKey: heroKey,
            pitch: heroMeta[state.hero].voicePitch,
            lines: [
              "Klik! Umandar ang lumang riles at sumindi lahat ng nakasabit na parol sa ibabaw ng binahang estasyon!",
              "Alisin natin ang mga Alipato Wisp gamit ang Kislap (✦) at 3-Hit Extended Attack (⚔)!"
            ]
          };
        }
        return {
          speaker: heroMeta[state.hero].name,
          portraitKey: heroKey,
          pitch: heroMeta[state.hero].voicePitch,
          lines: ["Naka-on na ang Lumang Rail Lever—maliwanag na ang mga parol sa buong riles!"]
        };
      }

      if (id === "diwata_altar") {
        var aliveWisps = state.enemies ? state.enemies.filter(function (e) { return e.alive; }).length : 0;
        if (state.ch2Cleared) {
          return {
            speaker: "Diwata ng Balete",
            portraitKey: "diwataPortrait",
            pitch: 580,
            lines: [
              "Nasa inyong magkapatid na ang basbas ng Agimat ng Hiraya, Lakan at Tala.",
              "Tahimik na muli ang Lubog na Riles. Maghanda para sa susunod pang kabanata ng inyong paglalakbay!"
            ]
          };
        }
        if (!state.ch2LeverPulled || aliveWisps > 0) {
          var todo = [];
          if (!state.ch2LeverPulled) todo.push("hilahin ang Lumang Rail Lever sa kaliwa");
          if (aliveWisps > 0) todo.push("pawiin ang " + aliveWisps + " Alipato Wisp (Kislap ✦ para mahilo, tapos Atake ⚔)");
          return {
            speaker: "Diwata ng Balete",
            portraitKey: "diwataPortrait",
            pitch: 580,
            lines: [
              "Nakabalot pa ng usok ng Alipato ang kristal ng estasyon...",
              "Bago ko ibigay ang basbas sa inyong magkapatid, kailangan mo munang " + todo.join(" at ") + "!"
            ]
          };
        }
        if (callbacks && callbacks.startCh2Climax) {
          callbacks.startCh2Climax();
          return null;
        }
      }

      if (id === "rails") {
        return {
          speaker: heroMeta[state.hero].name,
          portraitKey: heroKey,
          pitch: heroMeta[state.hero].voicePitch,
          lines: ["Kinalawang na ang lumang riles ng Silangan. Tila karugtong ito ng lubog na estasyon sa loob ng Balete!"]
        };
      }
      if (id === "bridge") {
        return {
          speaker: heroMeta[state.hero].name,
          portraitKey: heroKey,
          pitch: heroMeta[state.hero].voicePitch,
          lines: ["Malamig at malalim ang asul na tubig sa ilalim ng kahoy na tulay. Kitang-kita ang mga lumubog na bato at dahon ng liryo."]
        };
      }
      return {
        speaker: hotspot.speaker || heroMeta[state.hero].name,
        portraitKey: heroKey,
        pitch: hotspot.pitch || 450,
        lines: [hotspot.text || "..."]
      };
    }
  };
})();
