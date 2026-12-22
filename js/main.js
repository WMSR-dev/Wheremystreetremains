import {loadData} from './data.js';
import { startFilm, choices, initPlaceSelection} from './film.js';
import { initMessenger } from './desktop.js';
import { initDesktopIcons } from './desktop-icons.js';
import { initGallery } from './gallery.js';
import { t } from './i18n.js';
import { startNetworkSketch } from './network.js';
import { startTimed } from './timed.js';

// const data = await loadData();
// console.log('data loaded', data);

function showScene(name){
    document.querySelectorAll('.scene').forEach(el => {
        el.classList.toggle('active', el.id === `scene-${name}`);
    });
}

let desktopInitialized = false;

// let messengerInitialized = false;


function goToLoading() {
  showScene('loading');

  setTimeout(goToDesktop, 3000);
}

async function goToDesktop() {

    showScene('desktop');

    if (!desktopInitialized) {

        await initMessenger();

        await initGallery();

        initDesktopIcons();

        desktopInitialized = true;

    }

}


// function goToDesktop(){
//     showScene('desktop');
// }

showScene('film');
// startFilm(goToDesktop);
startNetworkSketch('network-1', 0, false);
startNetworkSketch('babaroti-vn', 20, true);
startNetworkSketch('network-2', 77, false);

initPlaceSelection();

startTimed();
startFilm(goToLoading);

// document.getElementById('begin').addEventListener('click',()=>{
//     showScene('desktop');
// })
