export function initCustomCursor() {
	const hideCursorStyle = document.createElement('style');
	hideCursorStyle.textContent = `*, *::before, *::after { cursor: none !important; }`;
	document.head.appendChild(hideCursorStyle);

	const cursor = document.createElement('div');
	cursor.classList.add('custom-cursor');
	document.body.appendChild(cursor);

	// Отдельный элемент PNG для hotspot
	const cursorImage = document.createElement('div');
	cursorImage.classList.add('cursor-hotspot-image');
	document.body.appendChild(cursorImage);

	let mouseX = 0;
	let mouseY = 0;
	let imageX = 0;
	let imageY = 0;
	let isHotspot = false;
	let animationFrame = null;

	const moveCursor = (e) => {
		mouseX = e.clientX;
		mouseY = e.clientY;

		cursor.style.left = `${mouseX}px`;
		cursor.style.top = `${mouseY}px`;
	};

	document.addEventListener('mousemove', moveCursor);

	document.addEventListener('mousemove', (e) => {
		const target = e.target;

		// Не определяем прозрачный hotspot как тёмный фон
		if (target.closest('.hotspot')) {
			cursor.classList.remove('hover-dark');
			return;
		}

		const computed = getComputedStyle(target);
		const bgColor = computed.backgroundColor;
		const rgb = bgColor.match(/\d+/g);

		if (rgb) {
			const brightness =
				(parseInt(rgb[0]) * 299 +
					parseInt(rgb[1]) * 587 +
					parseInt(rgb[2]) * 114) /
				1000;

			if (brightness < 128) {
				cursor.classList.add('hover-dark');
			} else {
				cursor.classList.remove('hover-dark');
			}
		}
	});

	const links = document.querySelectorAll(
		'a, .nav-link, [role="link"], button, img'
	);

	links.forEach((link) => {
		link.addEventListener('mouseenter', () => {
			cursor.classList.add('hover-link');
		});

		link.addEventListener('mouseleave', () => {
			cursor.classList.remove('hover-link');
		});

		link.addEventListener('mousedown', () => {
			cursor.classList.add('active-link');
		});

		link.addEventListener('mouseup', () => {
			cursor.classList.remove('active-link');
		});
	});

	// Плавное следование PNG за курсором
	const animateImage = () => {
		const speed = 0.15;

		imageX += (mouseX - imageX) * speed;
		imageY += (mouseY - imageY) * speed;

		cursorImage.style.left = `${imageX}px`;
		cursorImage.style.top = `${imageY}px`;

		if (isHotspot) {
			animationFrame = requestAnimationFrame(animateImage);
		}
	};

	const hotspots = document.querySelectorAll(
		'.hotspot-1, .hotspot-2, .hotspot-3, .hotspot-4'
	);

	hotspots.forEach((hotspot) => {
		hotspot.addEventListener(
			'touchstart',
			(e) => {
				if (!hotspot.classList.contains('touch-active')) {
					e.preventDefault();

					// Сбрасываем предыдущее активное состояние
					hotspots.forEach((item) => {
						item.classList.remove('touch-active');
					});

					hotspot.classList.add('touch-active');

					// Получаем координаты касания
					const touch = e.touches[0];

					mouseX = touch.clientX;
					mouseY = touch.clientY;

					// Сразу позиционируем PNG
					imageX = mouseX;
					imageY = mouseY;

					cursorImage.style.left = `${imageX}px`;
					cursorImage.style.top = `${imageY}px`;

					cursorImage.classList.add('visible');
				}
			},
			{ passive: false }
		);

		hotspot.addEventListener('mouseenter', () => {
			isHotspot = true;
			// cursor.style.opacity = '0';

			cursor.classList.add('hover-hotspot');
			cursorImage.classList.add('visible');

			imageX = mouseX;
			imageY = mouseY;

			cancelAnimationFrame(animationFrame);
			animationFrame = requestAnimationFrame(animateImage);
		});

		hotspot.addEventListener('mouseleave', () => {
			isHotspot = false;

			// cursor.style.opacity = '1';
			cursor.classList.remove('hover-hotspot');
			cursorImage.classList.remove('visible');

			hotspot.classList.remove('touch-active');

			cancelAnimationFrame(animationFrame);
		});
	});
}
