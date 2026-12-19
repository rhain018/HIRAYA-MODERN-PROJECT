/* HIRAYA v6 — Dialogue Registry (Portraits, Tindang Luz Shop, Chapter 1 & Chapter 2) */
(function () {
  "use strict";
  window.HirayaDialogue = {
    resolve: function (hotspot, state, heroMeta, callbacks) {
      var id = hotspot.dialogueId;
      var heroKey = state.hero === "lakan" ? "lakanPortrait" : "talaPortrait";
      var compKey = state.hero === "lakan" ? "talaPortrait" : "lakanPortrait";

      if (id === "bantay") {
        if (callbacks && callbacks.onPetDog) callbacks.onPetDog();
        return {
          speaker: "Bantay",
          portraitKey: "bantayPortrait",
          pitch: 640,
          lines: [
            "Aw! Aw! (Masayang kumakawag ang buntot ni Bantay habang nakatingin sa direksyon ng Balete!)",
            "Mukhang ramdam ni Bantay ang kakaibang liwanag sa silangan—at may nakakalat pang mga kumikinang na barya sa kalsada!"
          ]
        };
      }

      if (id === "shop_aling_luz") {
        state.talkedLuz = true;
        var openShopCb = (callbacks && callbacks.openShop) ? callbacks.openShop : null;
        if (!state.items.pandesal && !state.items.pandesalEaten && !state.freePandesalGiven) {
          state.freePandesalGiven = true;
          if (callbacks && callbacks.grantItem) callbacks.grantItem("pandesal", "Libreng Mainit na Pandesal mula kay Aling Luz!");
          return {
            speaker: "Aling Luz",
            portraitKey: "alingLuzPortrait",
            pitch: 440,
            onDone: openShopCb,
            lines: [
              "Uy, tuloy ka dito sa loob ng Tindang Luz! Heto, libreng mainit na pandesal para may lakas ka sa paglalakbay!",
              "Kung may nakolekta kang Barya, may bagong gawa akong Taho, Halo-Halo, at Kapeng Barako na nagpapalakas sa Kislap mo. Tingnan mo ang paninda ko!"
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
              ? "Naku, bayani na talaga kayo ng barangay! Pili ka lang ng paborito mong merienda!"
              : "Magandang hapon! Ano ang bibilhin mo ngayon—Taho para sa bilis, Halo-Halo para sa lakas ng Kislap, o Kapeng Barako?"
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
              "Aba'y tumino bigla ang signal ng lahat ng radyo ko nang magbukas ang lagusan ng Balete!",
              "Mag-ingat ka sa loob ng Lubog na Riles—gamitin mo ang Kislap (✦) para mahilo ang mga Alipato bago mo hampasin!"
            ]
          };
        }
        if (!state.items.transistor) {
          if (callbacks && callbacks.grantItem) callbacks.grantItem("transistor", "Sirang Transistor mula kay Mang Kardo!");
          return {
            speaker: "Mang Kardo",
            portraitKey: "mangKardoPortrait",
            pitch: 310,
            lines: [
              "Tsk, ayaw tumigil ng static nitong lumang radyo! Dalhin mo nga itong sirang transistor—kumikislap ang ilaw nito kapag malapit sa tamang batong Baybayin!",
              "Naaalala ko ang lumang tugma ng barangay: 'Una ang Hangin (I), sunod ang Liwanag (II), panghuli ang Alaala (III).'"
            ]
          };
        }
        return {
          speaker: "Mang Kardo",
          portraitKey: "mangKardoPortrait",
          pitch: 310,
          lines: [
            "Gamitin mo ang transistor at Kislap sa Balete: Una ang Hangin (I), sunod ang Liwanag (II), panghuli ang Alaala (III)!"
          ]
        };
      }

      if (id === "companion") {
        state.talkedCompanion = true;
        if (state.hero === "lakan") {
          return {
            speaker: "Tala",
            portraitKey: compKey,
            pitch: 540,
            lines: state.baleteOpened
              ? ["Kuya Lakan! Bukas na ang lagusan sa Balete—puwede na tayong pumasok sa Lubog na Riles ng Diwata! Magbaon muna tayo ng Halo-Halo kay Aling Luz!"]
              : [
                  "Kuya Lakan! Pasok ka muna sa Tindang Luz sa likod ko para sa merienda, o kausapin mo si Mang Kardo!",
                  state.items.notebook
                    ? "Buti dala mo ang Kuwaderno ng Baybayin! Mauna ka sa silangan sa Balete, susunod ako agad kapag nagbukas ang liwanag!"
                    : "Baka nasa ibabaw pa ng mesa sa silid-tulugan ang lumang Kuwaderno ni Lola!"
                ]
          };
        }
        return {
          speaker: "Lakan",
          portraitKey: compKey,
          pitch: 360,
          lines: state.baleteOpened
            ? ["Ang galing mo, Tala! Bukas na ang lagusan ng Balete patungong Kabanata 2—pabili muna tayo ng merienda sa Tindang Luz bago lumusob!"]
            : [
                "Tala! Kanina pa kumikislap 'yang parol mo—ramdam nito ang mga batong Baybayin sa silangan.",
                state.items.notebook
                  ? "Dala mo na ang Kuwaderno! Subukan mo ang Kislap sa tamang ayos sa Balete—susunod ako kapag sumindi ang lagusan!"
                  : "Silipin mo ang mesa sa kwarto para sa Kuwaderno ng Baybayin, o pumasok muna sa Tindang Luz!"
              ]
        };
      }

      if (id === "stairs_overlook") {
        return {
          speaker: heroMeta[state.hero].name,
          portraitKey: heroKey,
          pitch: heroMeta[state.hero].voicePitch,
          lines: ["Tahimik ang itaas na eskinita ng Dapithapon. Tanaw mula rito ang mga bubong ng barangay at ang lumang riles sa silangan."]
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
        // Portal is OPEN -> Enter Chapter 2 directly!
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
              "Hina na ang dilim sa paligid ng Altar ng Diwata—alisin natin ang mga natitirang Alipato Wisp gamit ang Kislap (✦) at Atake (⚔)!"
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
              "Nasa inyo na ang basbas ng Agimat ng Hiraya, " + heroMeta[state.hero].name + ".",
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
              "Bago ko mabuksan ang basbas, kailangan mo munang " + todo.join(" at ") + "!"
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
