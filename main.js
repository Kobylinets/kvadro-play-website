// Підключення Firebase
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.13.0/firebase-app.js";
import { getFirestore, collection, addDoc, query, where, getDocs } from "https://www.gstatic.com/firebasejs/10.13.0/firebase-firestore.js";

const firebaseConfig = {
    apiKey: "AIzaSyCADbyW5ABpP9MYpahYbZYd9vporitFxzw",
    authDomain: "kvadroplay-210f4.firebaseapp.com",
    projectId: "kvadroplay-210f4",
    storageBucket: "kvadroplay-210f4.firebasestorage.app",
    messagingSenderId: "732087960465",
    appId: "1:732087960465:web:981aa6eb45f06458949030"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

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
    const galleryItems = document.querySelectorAll('.gallery-item');
    const lightbox = document.getElementById('lightbox');
    const lightboxImg = document.getElementById('lightbox-img');
    const lightboxVideo = document.getElementById('lightbox-video');
    const closeBtn = document.querySelector('.lightbox-close');

    if (galleryItems.length > 0 && lightbox) {
        galleryItems.forEach(item => {
            item.addEventListener('click', () => {
                const img = item.querySelector('img');
                const video = item.querySelector('video');

                lightbox.classList.add('active');
                document.body.style.overflow = 'hidden'; 

                if (img) {
                    lightboxImg.style.display = 'block';
                    lightboxVideo.style.display = 'none';
                    lightboxImg.src = img.src; 
                    
                    lightboxVideo.pause();
                    lightboxVideo.src = ''; 
                } else if (video) {
                    lightboxVideo.style.display = 'block';
                    lightboxImg.style.display = 'none';
                    lightboxVideo.src = video.src || video.currentSrc; 
                    lightboxVideo.play();
                }
            });
        });

        const closeLightbox = () => {
            lightbox.classList.remove('active');
            document.body.style.overflow = 'auto'; 
            lightboxVideo.pause(); 
            lightboxVideo.src = ''; 
        };

        closeBtn.addEventListener('click', closeLightbox);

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
            
            extraItems.forEach(item => {
                item.classList.toggle('show');
                if (item.classList.contains('show')) {
                    isExpanded = true;
                }
            });

            if (isExpanded) {
                loadMoreBtn.textContent = 'Згорнути';
            } else {
                loadMoreBtn.textContent = 'Всі фото та відео';
                document.getElementById('gallery').scrollIntoView({ behavior: 'smooth' });
            }
        });
    }

    // ================= МОДАЛЬНЕ ВІКНО БРОНЮВАННЯ =================
    const bookBtns = document.querySelectorAll('.btn-book');
    const bookingModal = document.getElementById('booking-modal');
    const closeBookingBtn = document.querySelector('.booking-close');

    const closeBookingModal = () => {
        if(bookingModal) {
            bookingModal.classList.remove('active');
            document.body.style.overflow = 'auto';
        }
    };

    if (bookBtns.length > 0 && bookingModal) {
        bookBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                bookingModal.classList.add('active');
                document.body.style.overflow = 'hidden';
            });
        });

        closeBookingBtn.addEventListener('click', closeBookingModal);

        bookingModal.addEventListener('click', (e) => {
            if (e.target === bookingModal) {
                closeBookingModal();
            }
        });
    }

  // ================= FIREBASE ВІДПРАВКА ДАНИХ З ФОРМИ (З перевіркою) =================
    const testForm = document.getElementById('test-form');
    
    if (testForm) {
        // Додаємо обмеження, щоб не можна було обрати дату в минулому
        const dateInput = document.getElementById('test-date');
        const today = new Date().toISOString().split('T')[0];
        dateInput.setAttribute('min', today);

        testForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const name = document.getElementById('test-name').value;
            const phone = document.getElementById('test-phone').value;
            const date = document.getElementById('test-date').value;
            const time = document.getElementById('test-time').value;
            const submitBtn = testForm.querySelector('button');
            
            submitBtn.textContent = 'Перевірка вільного часу...';
            submitBtn.disabled = true; // Блокуємо кнопку на час перевірки
            
            try {
                // 1. ПЕРЕВІРКА ОВЕРБУКІНГУ: Шукаємо чи є бронь на цю ж дату і час
                const q = query(
                    collection(db, "bookings"), 
                    where("date", "==", date), 
                    where("time", "==", time)
                );
                
                const querySnapshot = await getDocs(q);
                
                // Якщо знайшли хоча б один такий самий запис — відмовляємо
                if (!querySnapshot.empty) {
                    alert(`Вибачте, на ${date} о ${time} квадроцикли вже заброньовані. Будь ласка, оберіть інший час або дату!`);
                    submitBtn.textContent = 'Забронювати час';
                    submitBtn.disabled = false;
                    return; // Зупиняємо виконання, нічого не записуємо
                }

                // 2. ЯКЩО ВІЛЬНО: Робимо запис у базу
                submitBtn.textContent = 'Бронюємо...';
                await addDoc(collection(db, "bookings"), {
                    name: name,
                    phone: phone,
                    date: date,
                    time: time,
                    timestamp: new Date()
                });
                
                alert("Успіх! Час успішно заброньовано.");
                testForm.reset();
                closeBookingModal();
            } catch (error) {
                console.error("Помилка:", error);
                alert("Не вдалося відправити. Перевірте з'єднання з інтернетом.");
            } finally {
                submitBtn.textContent = 'Забронювати час';
                submitBtn.disabled = false;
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
