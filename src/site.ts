const navigationTabs = document.querySelectorAll('.topnav button');

const DEFAULT_PAGE = "#home"
function reloadTabs() {
    const location = window.location.hash? window.location.hash : DEFAULT_PAGE;

    for(const btn of navigationTabs) {
        const target = '#' + btn.getAttribute('data-target');
        if(target == location) {
            btn.classList.add("active");
            const targetBody = document.getElementById(btn.getAttribute('data-target')!);
            targetBody!.classList.add("active")
        } else { 
            btn.classList.remove("active");
            const targetBody = document.getElementById(btn.getAttribute('data-target')!);
            targetBody!.classList.remove("active")
        }
    }
}

function onTabButtonPressed(event: PointerEvent) {
    const element = event.target as Element
    const target = '#' + element.getAttribute('data-target');

    if(target == window.location.hash) return;
    window.location.hash = target;
    reloadTabs();
}

function imageGalleryPick(img: HTMLImageElement):void {
    const targetId = img.parentElement?.dataset['target']!;
    const target = document.getElementById(targetId + '-image') as HTMLImageElement;
    const desc = img.dataset['desc']!;

    target.src = img.src;
    target.alt = img.alt;

    target.nextElementSibling!.textContent = img.alt
    document.getElementById(targetId + '-description')!.textContent = desc;
}

for(const btn of navigationTabs) {
    //@ts-expect-error
    btn.addEventListener('click', onTabButtonPressed);
}

let first = true;
for(const img of document.querySelectorAll('.image-gallery > .row > img')) {
    (img as HTMLImageElement).onclick = ev=>imageGalleryPick(ev.target as HTMLImageElement);
    if(first) {
        (img as HTMLImageElement).click();
        first = false;
    }
}
reloadTabs();