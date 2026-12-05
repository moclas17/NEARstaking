const banner = document.querySelector('.banner-image');

banner.addEventListener('load', () => {
    banner.hidden = false;
}, { once: true });

banner.src = '/frutero-banner';
