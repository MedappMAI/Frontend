
function scaleScreen() {
    const screen = document.querySelector(".screen");

    const designWidth = 2400;
    const designHeight = 1800;

    const viewportWidth = document.documentElement.clientWidth;
    const viewportHeight = document.documentElement.clientHeight;

    const scale = Math.min(
        viewportWidth / designWidth,
        viewportHeight / designHeight
    );

    const scaledWidth = designWidth * scale;
    const scaledHeight = designHeight * scale;

    screen.style.transform = `scale(${scale})`;

    screen.style.left = `${(viewportWidth - scaledWidth) / 2}px`;
    // screen.style.top = `${(viewportHeight - scaledHeight) / 2}px`;
}

window.addEventListener("resize", scaleScreen);
window.addEventListener("load", scaleScreen);