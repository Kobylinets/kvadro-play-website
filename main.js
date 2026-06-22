document.addEventListener('DOMContentLoaded', () => {
    const burgerMenu = document.querySelector('.burger-menu');
    const mainNav = document.querySelector('.main-nav');
    const body = document.body;

    // Відкриття/закриття меню
    burgerMenu.addEventListener('click', () => {
        burgerMenu.classList.toggle('active');
        mainNav.classList.toggle('active');
        
        // Блокуємо скрол сторінки, коли меню відкрите
        if (mainNav.classList.contains('active')) {
            body.style.overflow = 'hidden';
        } else {
            body.style.overflow = 'auto';
        }
    });

    // Закриття меню при кліку на посилання
    const navLinks = document.querySelectorAll('.nav-list a');
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            burgerMenu.classList.remove('active');
            mainNav.classList.remove('active');
            body.style.overflow = 'auto';
        });
    });

    // ================= ГАЛЕРЕЯ (Lightbox для ФОТО та ВІДЕО) =================
    const galleryItems = document.querySelectorAll('.gallery-item'); // Тепер слухаємо клік по всій картці
    const lightbox = document.getElementById('lightbox');
    const lightboxImg = document.getElementById('lightbox-img');
    const lightboxVideo = document.getElementById('lightbox-video');
    const closeBtn = document.querySelector('.lightbox-close');

    if (galleryItems.length > 0 && lightbox) {
        galleryItems.forEach(item => {
            item.addEventListener('click', () => {
                // Шукаємо, що саме лежить у цій картці
                const img = item.querySelector('img');
                const video = item.querySelector('video');

                lightbox.classList.add('active');
                document.body.style.overflow = 'hidden'; 

                if (img) {
                    // Якщо в картці є картинка
                    lightboxImg.style.display = 'block';  // Показуємо фото
                    lightboxVideo.style.display = 'none'; // Ховаємо відео-плеєр
                    lightboxImg.src = img.src; 
                    
                    // Зупиняємо відео про всяк випадок
                    lightboxVideo.pause();
                    lightboxVideo.src = ''; 
                } else if (video) {
                    // Якщо в картці є відео
                    lightboxVideo.style.display = 'block'; // Показуємо відео-плеєр
                    lightboxImg.style.display = 'none';    // Ховаємо фото
                    lightboxVideo.src = video.src || video.currentSrc; 
                    lightboxVideo.play(); // Запускаємо відео
                }
            });
        });

        // Функція для закриття та очищення
        const closeLightbox = () => {
            lightbox.classList.remove('active');
            document.body.style.overflow = 'auto'; 
            lightboxVideo.pause(); 
            lightboxVideo.src = ''; 
        };

        // Закриття при кліку на хрестик
        closeBtn.addEventListener('click', closeLightbox);

        // Закриття при кліку на темний фон
        lightbox.addEventListener('click', (e) => {
            if (e.target === lightbox) {
                closeLightbox();
            }
        });
    }

    // ================= КНОПКА "ВСІ ФОТО" (Розгортання сітки) =================
    const loadMoreBtn = document.getElementById('load-more-btn');
    const extraItems = document.querySelectorAll('.gallery-item.extra-item');

    if (loadMoreBtn && extraItems.length > 0) {
        loadMoreBtn.addEventListener('click', () => {
            let isExpanded = false;
            
            // Перемикаємо клас видимості для кожного додаткового фото
            extraItems.forEach(item => {
                item.classList.toggle('show');
                if (item.classList.contains('show')) {
                    isExpanded = true;
                }
            });

            // Змінюємо текст кнопки відповідно до стану сітки
            if (isExpanded) {
                loadMoreBtn.textContent = 'Згорнути';
            } else {
                loadMoreBtn.textContent = 'Всі фото та відео';
                // Коли користувач згортає назад, плавно повертаємо його до початку галереї
                document.getElementById('gallery').scrollIntoView({ behavior: 'smooth' });
            }
        });
    }

    // ================= МОДАЛЬНЕ ВІКНО БРОНЮВАННЯ =================
    const bookBtns = document.querySelectorAll('.btn-book');
    const bookingModal = document.getElementById('booking-modal');
    const closeBookingBtn = document.querySelector('.booking-close');

    if (bookBtns.length > 0 && bookingModal) {
        // Відкриваємо вікно при кліку на будь-яку кнопку "Забронювати/Замовити"
        bookBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault(); // Запобігає різкому стрибку сторінки, якщо це посилання
                bookingModal.classList.add('active');
                document.body.style.overflow = 'hidden'; // Блокуємо фон
            });
        });

        // Функція закриття
        const closeBookingModal = () => {
            bookingModal.classList.remove('active');
            document.body.style.overflow = 'auto'; // Розблоковуємо фон
        };

        // Закриваємо по хрестику
        closeBookingBtn.addEventListener('click', closeBookingModal);

        // Закриваємо при кліку на темний фон поза вікном
        bookingModal.addEventListener('click', (e) => {
            if (e.target === bookingModal) {
                closeBookingModal();
            }
        });
    }
});

// ================= СЛАЙДЕР В HERO СЕКЦІЇ =================
const slides = document.querySelectorAll('.slide');
let currentSlide = 0;
const slideInterval = 5000; 

if (slides.length > 0) {
    setInterval(() => {
        slides[currentSlide].classList.remove('active');
        currentSlide = (currentSlide + 1) % slides.length;
        slides[currentSlide].classList.add('active');
    }, slideInterval);
}