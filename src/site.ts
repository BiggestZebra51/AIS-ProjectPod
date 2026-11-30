const navigationTabs = document.querySelectorAll('.topnav button');

function reloadTabs() {
    for(const btn of navigationTabs) {
        const target = '#' + btn.getAttribute('data-target');
        if(target == window.location.hash) {
            btn.classList.add("active");
            const targetBody = document.getElementById(btn.getAttribute('data-target')!);
            targetBody!.style.display = 'block'
        } else { 
            btn.classList.remove("active");
            const targetBody = document.getElementById(btn.getAttribute('data-target')!);
            targetBody!.style.display = 'none'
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

for(const btn of navigationTabs) {
    //@ts-expect-error
    btn.addEventListener('click', onTabButtonPressed)
}
reloadTabs();

console.log(window.location.hash);