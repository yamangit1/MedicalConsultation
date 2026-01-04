// بيانات الأطباء
const doctors = [
    {
        id: 1,
        name: "د. أحمد محمد",
        specialty: "أمراض القلب والشرايين",
        image: "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=400&h=400&fit=crop",
        rating: 4.8,
        experience: 15,
        available: true,
        price: " 200 ليرة"
    },
    {
        id: 2,
        name: "د. سارة خالد",
        specialty: "طب الأطفال",
        image: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=400&h=400&fit=crop",
        rating: 4.9,
        experience: 10,
        available: true,
        price: "800 ليرة"
    },
        { 
            id: 3,
            name: "د. خالد حسن",
            specialty: "جراحة العظام",
            image: "https://images.unsplash.com/photo-1537368910025-700350fe46c7?w=400&h=400&fit=crop",
            rating: 4.7,
            experience: 20,
            available: false 
        }
];

// تهيئة التطبيق عند تحميل الصفحة
document.addEventListener('DOMContentLoaded', function() {
    console.log('تم تحميل الصفحة بنجاح');
    
    // تحميل جميع المكونات
    try {
        loadDoctors();
        setupMobileMenu();
        setupBackToTop();
        setupNavbarScroll();
        setupContactForm();
        setupAnimations();
        console.log('جميع المكونات تم تحميلها بنجاح');
    } catch (error) {
        console.error('حدث خطأ في تحميل المكونات:', error);
    }
});

// تحميل قائمة الأطباء
function loadDoctors() {
    const container = document.getElementById('doctorsContainer');
    if (!container) {
        console.error('لم يتم العثور على العنصر doctorsContainer');
        return;
    }
    
    let doctorsHTML = '';
    doctors.forEach(doctor => {
        doctorsHTML += `
        <div class="doctor-card">
            <div class="doctor-image">
                <img src="${doctor.image}" alt="${doctor.name}" onerror="this.src='https://via.placeholder.com/400x400?text=صورة+الطبيب'">
            </div>
            <div class="doctor-info">
                <h3>${doctor.name}</h3>
                <div class="doctor-specialty">${doctor.specialty}</div>
                <div class="doctor-rating">
                    ${generateStars(doctor.rating)}
                    <span>(${doctor.rating})</span>
                </div>
                <div class="doctor-experience">
                    <i class="fas fa-briefcase"></i> خبرة: ${doctor.experience} سنة
                </div>
                <div class="doctor-price">
                    <i class="fas fa-money-bill-wave"></i> ${doctor.price}
                </div>
                <div class="doctor-availability ${doctor.available ? 'available' : 'unavailable'}">
                    ${doctor.available ? '<i class="fas fa-check-circle"></i> متاح الآن' : '<i class="fas fa-clock"></i> غير متاح'}
                </div>
                <button class="btn btn-primary mt-3" onclick="bookAppointment(${doctor.id})" style="margin-top: 15px;">
                    <i class="fas fa-calendar-plus"></i> حجز موعد
                </button>
            </div>
        </div>
       `;
    });
    
    container.innerHTML = doctorsHTML;
    console.log('تم تحميل ' + doctors.length + ' طبيب');
}

// توليد النجوم للتقييم
function generateStars(rating) {
    let stars = '';
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;
    
    for (let i = 1; i <= 5; i++) {
        if (i <= fullStars) {
            stars += '<i class="fas fa-star"></i>';
        } else if (i === fullStars + 1 && hasHalfStar) {
            stars += '<i class="fas fa-star-half-alt"></i>';
        } else {
            stars += '<i class="far fa-star"></i>';
        }
    }
    return stars;
}

// إعداد القائمة المتحركة للهواتف
function setupMobileMenu() {
    const hamburger = document.getElementById('hamburger');
    const navMenu = document.querySelector('.nav-menu');
    
    if (!hamburger || !navMenu) {
        console.warn('لم يتم العثور على عناصر القائمة المتحركة');
        return;
    }
    
    hamburger.addEventListener('click', function() {
        this.classList.toggle('active');
        navMenu.classList.toggle('active');
        console.log('تم النقر على القائمة المتحركة');
    });
    
    // إغلاق القائمة عند النقر على رابط
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        link.addEventListener('click', function() {
            if (hamburger) hamburger.classList.remove('active');
            if (navMenu) navMenu.classList.remove('active');
            
            // تحديث الرابط النشط
            navLinks.forEach(l => l.classList.remove('active'));
            this.classList.add('active');
            console.log('تم النقر على رابط: ' + this.textContent);
        });
    });
}

// إعداد زر العودة للأعلى
function setupBackToTop() {
    const backToTopBtn = document.getElementById('backToTop');
    
    if (!backToTopBtn) {
        console.warn('لم يتم العثور على زر العودة للأعلى');
        return;
    }
    
    window.addEventListener('scroll', function() {
        if (window.pageYOffset > 300) {
            backToTopBtn.classList.add('show');
        } else {
            backToTopBtn.classList.remove('show');
        }
    });
    
    backToTopBtn.addEventListener('click', function() {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
        console.log('العودة إلى الأعلى');
    });
}

// إعداد تأثير الشريط العلوي عند التمرير
function setupNavbarScroll() {
    const navbar = document.querySelector('.navbar');
    
    if (!navbar) {
        console.warn('لم يتم العثور على شريط التنقل');
        return;
    }
    
    window.addEventListener('scroll', function() {
        if (window.pageYOffset > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });
}

// إعداد نموذج الاتصال
function setupContactForm() {
    const contactForm = document.getElementById('contactForm');
    
    if (!contactForm) {
        console.warn('لم يتم العثور على نموذج الاتصال');
        return;
    }
    
    contactForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        // جمع بيانات النموذج
        const name = this.querySelector('input[type="text"]').value;
        const email = this.querySelector('input[type="email"]').value;
        const subject = this.querySelectorAll('input[type="text"]')[1].value;
        const message = this.querySelector('textarea').value;
        
        // التحقق من البيانات
        if (!name || !email || !subject || !message) {
            showNotification('يرجى ملء جميع الحقول', 'error');
            return;
        }
        
        // محاكاة إرسال النموذج
        console.log('بيانات الاتصال:', { name, email, subject, message });
        showNotification('شكراً لك! سيتم الرد على رسالتك في أقرب وقت.', 'success');
        
        // إعادة تعيين النموذج
        this.reset();
    });
}

// إعدادات الحركات والتفعيلات
function setupAnimations() {
    // إضافة تأثير عند التمرير
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animated', 'fadeInUp');
            }
        });
    }, observerOptions);
    
    // مراقبة العناصر لإضافة الحركات
    const elementsToAnimate = document.querySelectorAll('.feature-card, .service-card, .doctor-card, .testimonial-card');
    elementsToAnimate.forEach(element => {
        observer.observe(element);
    });
}

// عرض إشعار
function showNotification(message, type = 'info') {
    // إنشاء عنصر الإشعار
    const notification = document.createElement('div');
    notification.className =`notification notification-${type}`;
    notification.innerHTML = `
        <span>${message}</span>
        <button onclick="this.parentElement.remove()">
            <i class="fas fa-times"></i>
        </button>
    `;
    
    // إضافة الأنماط
    notification.style.cssText = ` 
        position: fixed;
        top: 100px;
        left: 20px;
        background: ${type === 'success' ? '#4CAF50' : type === 'error' ? '#f44336' : '#2196F3'};
        color: white;
        padding: 15px 20px;
        border-radius: 8px;
        display: flex;
        justify-content: space-between;
        align-items: center;
        z-index: 9999;
        animation: slideIn 0.3s ease;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        min-width: 300px;
        max-width: 400px;
    `;
    
    document.body.appendChild(notification);
    
    // إزالة الإشعار تلقائياً بعد 5 ثواني
    setTimeout(() => {
        if (notification.parentElement) {
            notification.remove();
        }
    }, 5000);
}

// حجز موعد مع طبيب
function bookAppointment(doctorId) {
    const doctor = doctors.find(d => d.id === doctorId);
    if (!doctor) {
        console.error('لم يتم العثور على الطبيب');
        return;
    }
    
    showNotification(`سيتم توجيهك الى صفحة حجز موعد مع ${doctor.name}`, 'success');
    console.log('حجز موعد مع الطبيب: ' + doctor.name);
    
    // في التطبيق الحقيقي، هنا ننقل المستخدم إلى صفحة الحجز
    // window.location.href = pages/booking.html?doctor=${doctorId};
}

// تحديث الرابط النشط حسب التمرير
window.addEventListener('scroll', function() {
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-link');
    
    let current = '';
    
    sections.forEach(section => {
        const sectionTop = section.offsetTop;
        const sectionHeight = section.clientHeight;
        
        if (window.pageYOffset >= sectionTop - 150) {
            current = section.getAttribute('id');
        }
    });
    
    navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === `#${current}`) {
            link.classList.add('active');
        }
    });
});

// إضافة أنماط CSS للزر والإشعارات
const style = document.createElement('style');
style.textContent =`
    .mt-3 { margin-top: 15px !important; }
    .doctor-price {
        color: #2E8B57;
        font-weight: 600;
        margin: 10px 0;
    }
    .doctor-price i {
        margin-left: 8px;
    }
    .available {
        background-color: #d4edda;
        color: #155724;
        padding: 5px 15px;
        border-radius: 20px;
        display: inline-block;
        margin: 10px 0;
    }
    .unavailable {
        background-color: #f8d7da;
        color: #721c24;
        padding: 5px 15px;
        border-radius: 20px;
        display: inline-block;
        margin: 10px 0;
    }
    .notification button {
        background: none;
        border: none;
        color: white;
        cursor: pointer;
        font-size: 1.2rem;
        margin-right: 10px;
    }
    @keyframes slideIn {
        from {
            transform: translateX(-100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    .animated {
        animation-duration: 1s;
        animation-fill-mode: both;
    }
    .fadeInUp {
        animation-name: fadeInUp;
    }
    @keyframes fadeInUp {
        from {
            opacity: 0;
            transform: translateY(20px);
        }
        to {
            opacity: 1;
            transform: translateY(0);
        }
    }
        `
;
document.head.appendChild(style);

console.log('تم تحميل main.js بنجاح');