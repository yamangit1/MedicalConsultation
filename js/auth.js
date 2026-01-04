/**
 * ملف المصادقة - منصة طبيبي
 * معالجة تسجيل الدخول والتسجيل والتحقق من المستخدمين
 * النسخة المحسنة والمكتملة
 */

// ============================================
// 1. المتغيرات العامة والإعدادات
// ============================================

const API_BASE_URL = 'https://api.tibbi.com'; // URL الخادم (في التطبيق الحقيقي)
const SESSION_TIMEOUT = 30 * 60 * 1000; // 30 دقيقة للجلسة

// حالات التطبيق
const AppState = {
    currentUser: null,
    isAuthenticated: false,
    userType: null,
    sessionStart: null
};

// رسائل الأخطاء المخصصة
const ErrorMessages = {
    REQUIRED_FIELDS: 'يرجى ملء جميع الحقول المطلوبة',
    PASSWORD_MISMATCH: 'كلمتا المرور غير متطابقتين',
    PASSWORD_LENGTH: 'كلمة المرور يجب أن تكون 6 أحرف على الأقل',
    TERMS_REQUIRED: 'يجب الموافقة على الشروط والأحكام',
    INVALID_EMAIL: 'البريد الإلكتروني غير صالح',
    INVALID_PHONE: 'رقم الهاتف غير صالح',
    AGE_REQUIREMENT: 'يجب أن تكون عمرك 18 سنة على الأقل للتسجيل',
    INVALID_CREDENTIALS: 'البريد الإلكتروني أو كلمة المرور غير صحيحة',
    NETWORK_ERROR: 'حدث خطأ في الاتصال بالخادم. يرجى المحاولة لاحقاً',
    SERVER_ERROR: 'حدث خطأ في الخادم. يرجى المحاولة لاحقاً'
};

// ============================================
// 2. تهيئة التطبيق
// ============================================

document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 تهيئة نظام المصادقة...');
    
    try {
        // استعادة حالة المستخدم من localStorage
        restoreUserSession();
        
        // إعداد النماذج
        setupAuthForms();
        
        // إعداد الميزات الإضافية
        setupAdditionalFeatures();
        
        // إعداد المستمعين للأحداث
        setupEventListeners();
        
        // التحقق من انتهاء الجلسة
        checkSessionTimeout();
        
        console.log('✅ نظام المصادقة جاهز للعمل');
    } catch (error) {
        console.error('❌ خطأ في تهيئة نظام المصادقة:', error);
        showNotification('حدث خطأ في تهيئة النظام', 'error');
    }
});

// ============================================
// 3. دوال إعداد المكونات
// ============================================

/**
 * إعداد نماذج المصادقة
 */
function setupAuthForms() {
    // نموذج تسجيل الدخول
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        console.log('📝 إعداد نموذج تسجيل الدخول');
        loginForm.addEventListener('submit', handleLogin);
        setupPasswordToggle(loginForm);
    }
    
    // نموذج التسجيل
    const registerForm = document.getElementById('registerForm');
    if (registerForm) {
        console.log('📝 إعداد نموذج التسجيل');
        registerForm.addEventListener('submit', handleRegister);
        setupPasswordToggle(registerForm);
        setupUserTypeFields();
    }
    
    // نموذج استعادة كلمة المرور
    const forgotForm = document.getElementById('forgotPasswordForm');
    if (forgotForm) {
        forgotForm.addEventListener('submit', handleForgotPassword);
    }
}

/**
 * إعداد تبديل إظهار/إخفاء كلمة المرور
 */
function setupPasswordToggle(form) {
    const toggleButtons = form.querySelectorAll('.toggle-password');
    
    toggleButtons.forEach(button => {
        button.addEventListener('click', function() {
            const input = this.parentElement.querySelector('input[type="password"], input[type="text"]');
            const icon = this.querySelector('i');
            
            if (!input || !icon) return;
            
            if (input.type === 'password') {
                input.type = 'text';
                icon.classList.remove('fa-eye');
                icon.classList.add('fa-eye-slash');
                this.setAttribute('title', 'إخفاء كلمة المرور');
            } else {
                input.type = 'password';
                icon.classList.remove('fa-eye-slash');
                icon.classList.add('fa-eye');
                this.setAttribute('title', 'إظهار كلمة المرور');
            }
        });
    });
}
/**
 * إعداد حقول نوع المستخدم
 */
function setupUserTypeFields() {
    const userTypeSelect = document.getElementById('userType');
    if (!userTypeSelect) return;
    
    userTypeSelect.addEventListener('change', function() {
        const userType = this.value;
        console.log(`🔄 تغيير نوع الحساب إلى: ${userType}`);
        
        // إظهار/إخفاء الحقول المناسبة
        toggleUserSpecificFields(userType);
        
        // إعادة تعيين التحقق من الصحة
        resetValidation();
    });
}

/**
 * تبديل الحقول حسب نوع المستخدم
 */
function toggleUserSpecificFields(userType) {
    const patientFields = document.getElementById('patientFields');
    const doctorFields = document.getElementById('doctorFields');
    
    // إخفاء جميع الحقول أولاً
    if (patientFields) patientFields.classList.add('hidden');
    if (doctorFields) doctorFields.classList.add('hidden');
    
    // إظهار الحقول المناسبة
    switch (userType) {
        case 'patient':
            if (patientFields) {
                patientFields.classList.remove('hidden');
                setupPatientFields();
            }
            break;
        case 'doctor':
            if (doctorFields) {
                doctorFields.classList.remove('hidden');
                setupDoctorFields();
            }
            break;
    }
}

/**
 * إعداد حقول المريض
 */
function setupPatientFields() {
    // إعداد اختيار زمرة الدم
    const bloodGroupSelect = document.getElementById('bloodGroup');
    if (bloodGroupSelect) {
        bloodGroupSelect.addEventListener('change', function() {
            const bloodTypeOptions = document.getElementById('bloodTypeOptions');
            if (bloodTypeOptions) {
                bloodTypeOptions.classList.toggle('hidden', !this.value);
            }
        });
    }
    
    // إعداد أزرار نوع الدم
    setupBloodTypeButtons();
    
    // إعداد الإكمال التلقائي للأعراض
    setupSymptomsAutocomplete();
}

/**
 * إعداد أزرار نوع الدم (+/-)
 */
function setupBloodTypeButtons() {
    const buttons = document.querySelectorAll('.blood-group-option');
    buttons.forEach(button => {
        button.addEventListener('click', function() {
            const type = this.dataset.type;
            selectBloodType(type);
        });
    });
}

/**
 * اختيار نوع الدم
 */
function selectBloodType(type) {
    const buttons = document.querySelectorAll('.blood-group-option');
    buttons.forEach(btn => btn.classList.remove('selected'));
    
    const selectedBtn = document.querySelector(`[data-type="${type}"]`);
    if (selectedBtn) {
        selectedBtn.classList.add('selected');
        document.getElementById('bloodType').value = type;
    }
}

/**
 * إعداد الإكمال التلقائي للأعراض
 */
function setupSymptomsAutocomplete() {
    const symptomsInput = document.getElementById('symptoms');
    if (!symptomsInput) return;
    
    const commonSymptoms = [
        'صداع', 'حمى', 'سعال', 'تعب', 'غثيان', 'دوار',
        'ألم في الصدر', 'صعوبة في التنفس', 'ألم في البطن',
        'تورم', 'طفح جلدي', 'ألم في المفاصل'
    ];
    
    symptomsInput.addEventListener('input', function() {
        // يمكن إضافة الإكمال التلقائي هنا
    });
}

/**
 * إعداد حقول الطبيب
 */
function setupDoctorFields() {
    // إعداد اختيار الاختصاص
    const specializationSelect = document.getElementById('specialization');
    if (specializationSelect) {
        specializationSelect.addEventListener('change', function() {
            const otherField = document.getElementById('otherSpecializationField');
            if (otherField) {
                otherField.classList.toggle('hidden', this.value !== 'other');
            }
        });
    }
    
    // إعداد قائمة الاختصاصات التفصيلية
    setupSpecializationGrid();
    
    // التحقق من سنوات الخبرة
    const experienceInput = document.getElementById('yearsOfExperience');
    if (experienceInput) {
        experienceInput.addEventListener('blur', function() {
            validateExperience(this.value);
        });
    }
}
/**
 * إعداد شبكة الاختصاصات
 */
function setupSpecializationGrid() {
    const specializations = [
        "سمعيات", "علاج حساسية", "أمراض ذكورة", "القلب", "جراحة القلب والأوعية الدموية",
        "طبيب أعصاب", "طبيب أسنان", "أمراض جلدية", "غدد صماء", "أمراض الجهاز الهضمي",
        "أمراض نسائية", "أمراض نفسية", "أمراض الدم", "أمراض الكبد", "طبيب مناعة",
        "طبيب باطني", "طبيب حديثي الولادة", "طبيب العظام", "طبيب أطفال", "جراح تجميل",
        "بيطري", "مسالك بولية", "روماتيزم", "عيون", "أورام"
    ];
    
    const gridContainer = document.getElementById('detailedSpecializations');
    if (!gridContainer) return;
    
    gridContainer.innerHTML = '';
    
    specializations.forEach(spec => {
        const option = document.createElement('div');
        option.className = 'specialization-option';
        option.dataset.value = spec;
        option.innerHTML = `
            <i class="fas fa-check-circle"></i>
            <span>${spec}</span>
       ` ;
        
        option.addEventListener('click', function() {
            selectSpecialization(spec);
        });
        
        gridContainer.appendChild(option);
    });
}

/**
 * اختيار الاختصاص
 */
function selectSpecialization(spec) {
    const options = document.querySelectorAll('.specialization-option');
    options.forEach(opt => opt.classList.remove('selected'));
    
    const selectedOption = document.querySelector(`[data-value="${spec}"]`);
    if (selectedOption) {
        selectedOption.classList.add('selected');
        document.getElementById('selectedSpecialization').value = spec;
        
        // تحديث حقل الاختصاص الرئيسي
        const mainSelect = document.getElementById('specialization');
        if (mainSelect && !mainSelect.value) {
            mainSelect.value = 'other';
            const otherInput = document.getElementById('otherSpecialization');
            if (otherInput) otherInput.value = spec;
        }
    }
}

/**
 * إعداد الميزات الإضافية
 */
function setupAdditionalFeatures() {
    // إعداد التواريخ
    setupDateInputs();
    
    // إعداد التحقق من المدخلات
    setupInputValidation();
    
    // إعداد الروابط السريعة
    setupQuickLinks();
}

/**
 * إعداد التواريخ
 */
function setupDateInputs() {
    const dateInputs = document.querySelectorAll('input[type="date"]');
    const today = new Date().toISOString().split('T')[0];
    
    dateInputs.forEach(input => {
        // تعيين الحد الأقصى للتاريخ (اليوم)
        input.max = today;
        
        // تعيين الحد الأدنى للتاريخ (1900-01-01)
        input.min = '1900-01-01';
        
        // إضافة مستمع للتحقق
        input.addEventListener('change', function() {
            validateDate(this);
        });
    });
}

/**
 * إعداد التحقق من المدخلات
 */
function setupInputValidation() {
    // التحقق من البريد الإلكتروني
    const emailInputs = document.querySelectorAll('input[type="email"]');
    emailInputs.forEach(input => {
        input.addEventListener('blur', function() {
            validateEmail(this);
        });
    });
    
    // التحقق من رقم الهاتف
    const phoneInputs = document.querySelectorAll('input[type="tel"]');
    phoneInputs.forEach(input => {
        input.addEventListener('blur', function() {
            validatePhone(this);
        });
    });
}

/**
 * إعداد الروابط السريعة
 */
function setupQuickLinks() {
    // رابط التحويل بين تسجيل الدخول والتسجيل
    const toggleLinks = document.querySelectorAll('.auth-toggle-link');
    toggleLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const targetPage = this.dataset.target;
            if (targetPage) {
                window.location.href = targetPage;
            }
        });
    });
}

/**
 * إعداد المستمعين للأحداث
 */
function setupEventListeners() {
    // إعادة تعيين النماذج
    document.addEventListener('reset', function(e) {
        if (e.target.matches('.auth-form')) {
            resetForm(e.target);
        }
    });
    
    // منع الإرسال المزدوج
    document.addEventListener('submit', function(e) {
        if (e.target.matches('.auth-form')) {
            const submitBtn = e.target.querySelector('button[type="submit"]');
            if (submitBtn && submitBtn.disabled) {
                e.preventDefault();
            }
        }
    });
    
    // تحديث الصفحة عند الخروج
    window.addEventListener('beforeunload', function() {
        saveUserSession();
    });
}

// ============================================
// 4. معالجة النماذج
// ============================================

/**
 * معالجة تسجيل الدخول
 */
async function handleLogin(e) {
    e.preventDefault();
    console.log('🔐 معالجة تسجيل الدخول...');
    
    const form = e.target;
    const formData = getFormData(form);
    
    // التحقق من البيانات
    if (!validateLoginData(formData)) {
        return;
    }
    
    try {
        // إظهار حالة التحميل
        setFormLoading(form, true);
        
        // محاكاة طلب API (في التطبيق الحقيقي ستكون request حقيقية)
        const response = await mockLoginRequest(formData);
        
        if (response.success) {
            // حفظ بيانات المستخدم
            saveUserData(response.user);
            
            // عرض رسالة النجاح
            showNotification('تم تسجيل الدخول بنجاح!', 'success');
            
            // توجيه المستخدم للصفحة المناسبة
            redirectAfterLogin(response.user.userType);
            
        } else {
            showNotification(response.message || ErrorMessages.INVALID_CREDENTIALS, 'error');
        }
        
    } catch (error) {
        console.error('❌ خطأ في تسجيل الدخول:', error);
        showNotification(ErrorMessages.NETWORK_ERROR, 'error');
    } finally {
        setFormLoading(form, false);
    }
}

/**
 * معالجة التسجيل
 */
async function handleRegister(e) {
    e.preventDefault();
    console.log('📝 معالجة التسجيل...');
    
    const form = e.target;
    const formData = getFormData(form);
    
    // تحديد نوع المستخدم
    const userType = formData.userType;
    
    // التحقق من البيانات الأساسية
    if (!validateBasicRegistrationData(formData)) {
        return;
    }
    
    // التحقق من البيانات حسب نوع المستخدم
    if (userType === 'patient') {
        if (!validatePatientData(formData)) {
            return;
        }
    } else if (userType === 'doctor') {
        if (!validateDoctorData(formData)) {
            return;
        }
    } else {
        showNotification('يرجى اختيار نوع الحساب', 'error');
        return;
    }
    
    try {
        // إظهار حالة التحميل
        setFormLoading(form, true);
        
        // محاكاة طلب API
        const response = await mockRegisterRequest(formData);
        
        if (response.success) {
            // حفظ بيانات المستخدم
            saveUserData(response.user);
            
            // عرض رسالة النجاح
            const successMessage = userType === 'patient' 
                ? 'تم إنشاء حساب المريض بنجاح!'
                : 'تم إنشاء حساب الطبيب بنجاح! سيتم التحقق من بياناتك قريباً.';
            
            showNotification(successMessage, 'success');
            
            // توجيه المستخدم للصفحة المناسبة
            redirectAfterRegistration(userType);
            
        } else {
            showNotification(response.message || 'حدث خطأ في التسجيل', 'error');
        }
        
    } catch (error) {
        console.error('❌ خطأ في التسجيل:', error);
        showNotification(ErrorMessages.NETWORK_ERROR, 'error');
    } finally {
        setFormLoading(form, false);
    }
}

/**
 * معالجة استعادة كلمة المرور
 */
async function handleForgotPassword(e) {
    e.preventDefault();
    console.log('🔑 معالجة استعادة كلمة المرور...');
    
    const form = e.target;
    const email = form.querySelector('input[type="email"]').value;
    
    if (!validateEmailFormat(email)) {
        showNotification(ErrorMessages.INVALID_EMAIL, 'error');
        return;
    }
    
    try {
        setFormLoading(form, true);
        
        // محاكاة طلب API
        const response = await mockForgotPasswordRequest(email);
        
        if (response.success) {
            showNotification('تم إرسال رابط استعادة كلمة المرور إلى بريدك الإلكتروني', 'success');
            
            // إعادة تعيين النموذج
            form.reset();
            
            // العودة لتسجيل الدخول بعد تأخير
            setTimeout(() => {
                window.location.href = 'login.html';
            }, 3000);
            
        } else {
            showNotification(response.message || 'حدث خطأ في استعادة كلمة المرور', 'error');
        }
        
    } catch (error) {
        console.error('❌ خطأ في استعادة كلمة المرور:', error);
        showNotification(ErrorMessages.NETWORK_ERROR, 'error');
    } finally {
        setFormLoading(form, false);
    }
}

// ============================================
// 5. دوال التحقق من الصحة
// ============================================

/**
 * التحقق من بيانات تسجيل الدخول
 */
function validateLoginData(data) {
    if (!data.email || !data.password) {
        showNotification(ErrorMessages.REQUIRED_FIELDS, 'error');
        return false;
    }
    
    if (!validateEmailFormat(data.email)) {
        showNotification(ErrorMessages.INVALID_EMAIL, 'error');
        return false;
    }
    
    return true;
}

/**
 * التحقق من البيانات الأساسية للتسجيل
 */
function validateBasicRegistrationData(data) {
    const requiredFields = [
        'firstName', 'lastName', 'email', 'phone',
        'password', 'confirmPassword', 'dateOfBirth',
        'gender', 'userType'
    ];
    
    // التحقق من الحقول المطلوبة
    for (const field of requiredFields) {
        if (!data[field]) {
            showNotification(ErrorMessages.REQUIRED_FIELDS, 'error');
            return false;
        }
    }
    
    // التحقق من البريد الإلكتروني
    if (!validateEmailFormat(data.email)) {
        showNotification(ErrorMessages.INVALID_EMAIL, 'error');
        return false;
    }
    
    // التحقق من رقم الهاتف
    if (!validatePhoneFormat(data.phone)) {
        showNotification(ErrorMessages.INVALID_PHONE, 'error');
        return false;
    }
    
    // التحقق من كلمة المرور
    if (data.password !== data.confirmPassword) {
        showNotification(ErrorMessages.PASSWORD_MISMATCH, 'error');
        return false;
    }
    
    if (data.password.length < 6) {
        showNotification(ErrorMessages.PASSWORD_LENGTH, 'error');
        return false;
    }
    
    // التحقق من العمر
    if (!validateAge(data.dateOfBirth)) {
        showNotification(ErrorMessages.AGE_REQUIREMENT, 'error');
        return false;
    }
    
    // التحقق من الموافقة على الشروط
    if (!data.terms) {
        showNotification(ErrorMessages.TERMS_REQUIRED, 'error');
        return false;
    }
    
    return true;
}

/**
 * التحقق من بيانات المريض
 */
function validatePatientData(data) {
    if (!data.bloodGroup || !data.bloodType) {
        showNotification('يرجى تحديد زمرة الدم ونوعها', 'error');
        return false;
    }
    
    return true;
}

/**
 * التحقق من بيانات الطبيب
 */
function validateDoctorData(data) {
    const requiredFields = [
        'specialization', 'yearsOfExperience',
        'consultationFee', 'medicalLicense',
        'university', 'graduationYear', 'bio'
    ];
    
    for (const field of requiredFields) {
        if (!data[field]) {
            showNotification(`يرجى ملء حقل ${getFieldLabel(field)}`, 'error');
            return false;
        }
    }
    
    // التحقق من سنوات الخبرة
    if (data.yearsOfExperience < 0 || data.yearsOfExperience > 50) {
        showNotification('عدد سنوات الخبرة غير صالح', 'error');
        return false;
    }
    
    // التحقق من رسوم الاستشارة
    if (data.consultationFee <= 0) {
        showNotification('رسوم الاستشارة يجب أن تكون أكبر من صفر', 'error');
        return false;
    }
    
    // التحقق من سنة التخرج
    const currentYear = new Date().getFullYear();
    if (data.graduationYear < 1950 || data.graduationYear > currentYear) {
        showNotification('سنة التخرج غير صالحة', 'error');
        return false;
    }
    
    return true;
}

/**
 * التحقق من صيغة البريد الإلكتروني
 */
function validateEmailFormat(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

/**
 * التحقق من صيغة رقم الهاتف
 */
function validatePhoneFormat(phone) {
    // قبول الأرقام العربية والدولية
    const phoneRegex = /^[\+]?[(]?[0-9]{3}[)]?[-\s\.]?[0-9]{3}[-\s\.]?[0-9]{4,6}$/;
    return phoneRegex.test(phone);
}

/**
 * التحقق من العمر
 */
function validateAge(dateOfBirth) {
    const birthDate = new Date(dateOfBirth);
    const today = new Date();
    
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
        age--;
    }
    
    return age >= 18;
}

/**
 * التحقق من البريد الإلكتروني
 */
function validateEmail(input) {
    if (!input.value) return;
    
    if (!validateEmailFormat(input.value)) {
        markInputInvalid(input, 'البريد الإلكتروني غير صالح');
    } else {
        markInputValid(input);
    }
}

/**
 * التحقق من رقم الهاتف
 */
function validatePhone(input) {
    if (!input.value) return;
    
    if (!validatePhoneFormat(input.value)) {
        markInputInvalid(input, 'رقم الهاتف غير صالح');
    } else {
        markInputValid(input);
    }
}

/**
 * التحقق من التاريخ
 */
function validateDate(input) {
    if (!input.value) return;
    
    const selectedDate = new Date(input.value);
    const today = new Date();
    
    if (selectedDate > today) {
        markInputInvalid(input, 'التاريخ يجب أن يكون في الماضي');
    } else if (!validateAge(input.value)) {
        markInputInvalid(input, 'يجب أن تكون عمرك 18 سنة على الأقل');
    } else {
        markInputValid(input);
    }
}

/**
 * التحقق من سنوات الخبرة
 */
function validateExperience(value) {
    const experience = parseInt(value);
    if (isNaN(experience) || experience < 0 || experience > 50) {
        showNotification('عدد سنوات الخبرة يجب أن يكون بين 0 و 50', 'error');
        return false;
    }
    return true;
}

// ============================================
// 6. دوال المساعدة
// ============================================

/**
 * الحصول على بيانات النموذج
 */
function getFormData(form) {
    const formData = new FormData(form);
    const data = {};
    
    for (const [key, value] of formData.entries()) {
        data[key] = value;
    }
    
    // إضافة البيانات الإضافية
    const additionalInputs = form.querySelectorAll('[data-form-field]');
    additionalInputs.forEach(input => {
        const fieldName = input.dataset.formField || input.name || input.id;
        if (fieldName) {
            data[fieldName] = input.value;
        }
    });
    
    // إضافة عناصر خاصة
    const bloodType = document.getElementById('bloodType');
    if (bloodType) data.bloodType = bloodType.value;
    
    const selectedSpec = document.getElementById('selectedSpecialization');
    if (selectedSpec) data.selectedSpecialization = selectedSpec.value;
    
    return data;
}

/**
 * تعيين حالة التحميل للنموذج
 */
function setFormLoading(form, isLoading) {
    const submitBtn = form.querySelector('button[type="submit"]');
    const loadingText = form.dataset.loadingText || 'جاري المعالجة...';
    
    if (!submitBtn) return;
    
    if (isLoading) {
        submitBtn.dataset.originalText = submitBtn.innerHTML;
        submitBtn.innerHTML = `<i class="fas fa-spinner fa-spin"></i> ${loadingText}`;
        submitBtn.disabled = true;
    } else {
        const originalText = submitBtn.dataset.originalText;
        if (originalText) {
            submitBtn.innerHTML = originalText;
        }
        submitBtn.disabled = false;
    }
}

/**
 * إعادة تعيين النموذج
 */
function resetForm(form) {
    // إعادة تعيين الحقول الديناميكية
    const userTypeSelect = document.getElementById('userType');
    if (userTypeSelect) {
        userTypeSelect.value = '';
        toggleUserSpecificFields('');
    }
    
    // إعادة تعيين التحقق
    resetValidation();
    
    console.log('🔄 تم إعادة تعيين النموذج');
}

/**
 * إعادة تعيين التحقق
 */
function resetValidation() {
    const invalidInputs = document.querySelectorAll('.is-invalid');
    invalidInputs.forEach(input => {
        input.classList.remove('is-invalid');
        const feedback = input.nextElementSibling;
        if (feedback && feedback.classList.contains('invalid-feedback')) {
            feedback.remove();
        }
    });
}

/**
 * ترميز المدخلات غير صالحة
 */
function markInputInvalid(input, message) {
    input.classList.add('is-invalid');
    input.classList.remove('is-valid');
    
    // إزالة رسالة الخطأ السابقة
    const existingFeedback = input.nextElementSibling;
    if (existingFeedback && existingFeedback.classList.contains('invalid-feedback')) {
        existingFeedback.remove();
    }
    
    // إضافة رسالة الخطأ الجديدة
    const feedback = document.createElement('div');
    feedback.className = 'invalid-feedback';
    feedback.textContent = message;
    input.parentNode.insertBefore(feedback, input.nextSibling);
    
    // التركيز على الحقل
    input.focus();
}

/**
 * ترميز المدخلات صالحة
 */
function markInputValid(input) {
    input.classList.remove('is-invalid');
    input.classList.add('is-valid');
    
    // إزالة رسالة الخطأ
    const feedback = input.nextElementSibling;
    if (feedback && feedback.classList.contains('invalid-feedback')) {
        feedback.remove();
    }
}

/**
 * الحصول على تسمية الحقل
 */
function getFieldLabel(fieldName) {
    const labels = {
        'firstName': 'الاسم الأول',
        'lastName': 'اسم العائلة',
        'email': 'البريد الإلكتروني',
        'phone': 'رقم الهاتف',
        'password': 'كلمة المرور',
        'confirmPassword': 'تأكيد كلمة المرور',
        'dateOfBirth': 'تاريخ الميلاد',
        'gender': 'الجنس',
        'userType': 'نوع الحساب',
        'bloodGroup': 'زمرة الدم',
        'specialization': 'الاختصاص',
        'yearsOfExperience': 'سنوات الخبرة',
        'consultationFee': 'رسوم الاستشارة',
        'medicalLicense': 'الرخصة الطبية',
        'university': 'الجامعة',
        'graduationYear': 'سنة التخرج',
        'bio': 'السيرة الذاتية'
    };
    
    return labels[fieldName] || fieldName;
}

// ============================================
// 7. إدارة الجلسات والمستخدمين
// ============================================

/**
 * حفظ بيانات المستخدم
 */
function saveUserData(userData) {
    try {
        // تعيين بيانات المستخدم
        AppState.currentUser = userData;
        AppState.isAuthenticated = true;
        AppState.userType = userData.userType;
        AppState.sessionStart = new Date();
        
        // حفظ في localStorage
        localStorage.setItem('currentUser', JSON.stringify(userData));
        localStorage.setItem('isAuthenticated', 'true');
        localStorage.setItem('sessionStart', AppState.sessionStart.toISOString());
        // إضافة إلى قائمة المستخدمين
        let allUsers = JSON.parse(localStorage.getItem('allUsers') || '[]');
        const existingIndex = allUsers.findIndex(u => u.email === userData.email);
        
        if (existingIndex >= 0) {
            allUsers[existingIndex] = userData;
        } else {
            allUsers.push(userData);
        }
        
        localStorage.setItem('allUsers', JSON.stringify(allUsers));
        
        console.log('💾 تم حفظ بيانات المستخدم:', userData);
        
    } catch (error) {
        console.error('❌ خطأ في حفظ بيانات المستخدم:', error);
    }
}

/**
 * استعادة جلسة المستخدم
 */
function restoreUserSession() {
    try {
        const isAuthenticated = localStorage.getItem('isAuthenticated');
        const userData = localStorage.getItem('currentUser');
        const sessionStart = localStorage.getItem('sessionStart');
        
        if (isAuthenticated === 'true' && userData) {
            AppState.currentUser = JSON.parse(userData);
            AppState.isAuthenticated = true;
            AppState.userType = AppState.currentUser.userType;
            AppState.sessionStart = sessionStart ? new Date(sessionStart) : new Date();
            
            console.log('🔄 تم استعادة جلسة المستخدم:', AppState.currentUser.email);
        }
        
    } catch (error) {
        console.error('❌ خطأ في استعادة الجلسة:', error);
    }
}

/**
 * حفظ حالة الجلسة
 */
function saveUserSession() {
    if (AppState.isAuthenticated) {
        localStorage.setItem('isAuthenticated', 'true');
        localStorage.setItem('sessionStart', AppState.sessionStart.toISOString());
    }
}

/**
 * التحقق من انتهاء الجلسة
 */
function checkSessionTimeout() {
    if (!AppState.sessionStart) return;
    
    const now = new Date();
    const sessionAge = now - AppState.sessionStart;
    
    if (sessionAge > SESSION_TIMEOUT) {
        logout();
        showNotification('انتهت مدة الجلسة، يرجى تسجيل الدخول مرة أخرى', 'warning');
    }
}

/**
 * تسجيل الخروج
 */
function logout() {
    // مسح حالة التطبيق
    AppState.currentUser = null;
    AppState.isAuthenticated = false;
    AppState.userType = null;
    AppState.sessionStart = null;
    
    // مسح localStorage
    localStorage.removeItem('currentUser');
    localStorage.removeItem('isAuthenticated');
    localStorage.removeItem('sessionStart');
    
    console.log('👋 تم تسجيل الخروج');
    
    // التوجيه لصفحة تسجيل الدخول
    window.location.href = 'login.html';
}

// ============================================
// 8. التوجيه وإعادة التوجيه
// ============================================

/**
 * التوجيه بعد تسجيل الدخول
 */
function redirectAfterLogin(userType) {
    setTimeout(() => {
        switch (userType) {
            case 'patient':
                window.location.href = 'pages/patient-welcome.html';
                break;
            case 'doctor':
                window.location.href = 'pages/doctor-waiting.html';
                break;
            default:
                window.location.href = '../index.html';
        }
    }, 1500);
}

/**
 * التوجيه بعد التسجيل
 */
function redirectAfterRegistration(userType) {
    setTimeout(() => {
        switch (userType) {
            case 'patient':
                window.location.href = 'pages/patient-welcome.html';
                break;
            case 'doctor':
                window.location.href = 'pages/doctor-waiting.html';
                break;
            default:
                window.location.href = 'login.html';
        }
    }, 2000);
}

// ============================================
// 9. محاكاة API (للاختبار)
// ============================================

/**
 * محاكاة طلب تسجيل الدخول
 */
function mockLoginRequest(formData) {
    return new Promise((resolve) => {
        setTimeout(() => {
            // بيانات اختبار
            const testUsers = [
                {
                    email: 'patient@example.com',
                    password: '123456',
                    userType: 'patient',
                    firstName: 'محمد',
                    lastName: 'أحمد'
                },
                {
                    email: 'doctor@example.com',
                    password: '123456',
                    userType: 'doctor',
                    firstName: 'د. أحمد',
                    lastName: 'محمد'
                }
            ];
            
            const user = testUsers.find(u => 
                u.email === formData.email && u.password === formData.password
            );
            
            if (user) {
                resolve({
                    success: true,
                    user: {
                        id: `user_${Date.now()}`,
                        ...user,
                        token: 'mock-jwt-token-' + Date.now()
                    }
                });
            } else {
                resolve({
                    success: false,
                    message: ErrorMessages.INVALID_CREDENTIALS
                });
            }
        }, 1000);
    });
}

/**
 * محاكاة طلب التسجيل
 */
function mockRegisterRequest(formData) {
    return new Promise((resolve) => {
        setTimeout(() => {
            // التحقق من البريد الموجود
            const allUsers = JSON.parse(localStorage.getItem('allUsers') || '[]');
            const emailExists = allUsers.some(user => user.email === formData.email);
            
            if (emailExists) {
                resolve({
                    success: false,
                    message: 'البريد الإلكتروني مسجل بالفعل'
                });
                return;
            }
            
            // إنشاء بيانات المستخدم
            const userId = `user_${Date.now()}`;
            const userData = {
                id: userId,
                ...formData,
                registrationDate: new Date().toISOString(),
                isVerified: formData.userType === 'patient',
                status: formData.userType === 'doctor' ? 'pending' : 'active'
            };
            
            // إضافة معلومات إضافية حسب النوع
            if (formData.userType === 'patient') {
                userData.medicalRecord = {
                    bloodGroup: `${formData.bloodGroup}${formData.bloodType}`,
                    symptoms: formData.symptoms || '',
                    chronicDiseases: formData.chronicDiseases || '',
                    previousSurgeries: formData.previousSurgeries || '',
                    allergies: formData.allergies || ''
                };
            } else if (formData.userType === 'doctor') {
                userData.professionalInfo = {
                    specialization: formData.specialization === 'other' 
                        ? formData.otherSpecialization 
                        : formData.specialization,
                    detailedSpecialization: formData.selectedSpecialization || '',
                    yearsOfExperience: parseInt(formData.yearsOfExperience) || 0,
                    consultationFee: parseInt(formData.consultationFee) || 0,
                    medicalLicense: formData.medicalLicense,
                    university: formData.university,
                    graduationYear: parseInt(formData.graduationYear) || 0,
                    bio: formData.bio
                };
                userData.rating = 0;
                userData.totalConsultations = 0;
            }
            
            resolve({
                success: true,
                user: userData
            });
        }, 1500);
    });
}

/**
 * محاكاة طلب استعادة كلمة المرور
 */
function mockForgotPasswordRequest(email) {
    return new Promise((resolve) => {
        setTimeout(() => {
            resolve({
                success: true,
                message: 'تم إرسال رابط إعادة التعيين إلى بريدك الإلكتروني'
            });
        }, 1000);
    });
}
// ============================================
// 10. عرض الإشعارات
// ============================================

/**
 * عرض إشعار للمستخدم
 */
function showNotification(message, type = 'info') {
    // إزالة أي إشعارات سابقة
    const existingNotifications = document.querySelectorAll('.custom-notification');
    existingNotifications.forEach(notification => {
        if (notification.parentElement) {
            notification.remove();
        }
    });
    
    // إنشاء الإشعار الجديد
    const notification = document.createElement('div');
    notification.className = `custom-notification notification-${type}`;
    
    // الأيقونة حسب النوع
    let icon = 'info-circle';
    switch (type) {
        case 'success': icon = 'check-circle'; break;
        case 'error': icon = 'exclamation-circle'; break;
        case 'warning': icon = 'exclamation-triangle'; break;
        case 'info': icon = 'info-circle'; break;
    }
    
    notification.innerHTML = `
        <i class="fas fa-${icon}"></i>
        <span>${message}</span>
        <button class="notification-close" onclick="this.parentElement.remove()">
            <i class="fas fa-times"></i>
        </button>
    `;
    
    // إضافة الأنماط
    const style = document.createElement('style');
    style.textContent = ` 
        .custom-notification {
            position: fixed;
            top: 20px;
            left: 20px;
            right: 20px;
            background: white;
            padding: 15px 20px;
            border-radius: 10px;
            box-shadow: 0 5px 20px rgba(0,0,0,0.15);
            display: flex;
            align-items: center;
            gap: 12px;
            z-index: 9999;
            animation: slideDown 0.3s ease;
            max-width: 500px;
            margin: 0 auto;
        }
        
        .notification-success {
            background: #d4edda;
            color: #155724;
            border: 1px solid #c3e6cb;
        }
        
        .notification-error {
            background: #f8d7da;
            color: #721c24;
            border: 1px solid #f5c6cb;
        }
        
        .notification-warning {
            background: #fff3cd;
            color: #856404;
            border: 1px solid #ffeaa7;
        }
        
        .notification-info {
            background: #d1ecf1;
            color: #0c5460;
            border: 1px solid #bee5eb;
        }
        
        .notification-close {
            background: none;
            border: none;
            color: inherit;
            cursor: pointer;
            margin-right: auto;
            padding: 0;
            font-size: 1.2rem;
        }
        
        @keyframes slideDown {
            from {
                opacity: 0;
                transform: translateY(-20px);
            }
            to {
                opacity: 1;
                transform: translateY(0);
            }
        }
        
        @media (max-width: 768px) {
            .custom-notification {
                left: 10px;
                right: 10px;
                padding: 12px 15px;
            }
        }
    `;
    
    document.head.appendChild(style);
    document.body.appendChild(notification);
    
    // إزالة الإشعار تلقائياً بعد 5 ثواني
    setTimeout(() => {
        if (notification.parentElement) {
            notification.remove();
        }
    }, 5000);
}

// ============================================
// 11. تصدير الدوال العامة
// ============================================

// تصدير الدوال التي قد تحتاجها ملفات أخرى
window.Auth = {
    logout: logout,
    isAuthenticated: () => AppState.isAuthenticated,
    getUser: () => AppState.currentUser,
    getUserType: () => AppState.userType,
    showNotification: showNotification
};

// ============================================
// 12. تهيئة الأنماط الإضافية
// ============================================
// إضافة أنماط CSS للتحقق من الصحة
const validationStyles = document.createElement('style');
validationStyles.textContent = `
    .is-valid {
        border-color: #28a745 !important;
        background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' width='8' height='8' viewBox='0 0 8 8'%3e%3cpath fill='%2328a745' d='M2.3 6.73L.6 4.53c-.4-1.04.46-1.4 1.1-.8l1.1 1.4 3.4-3.8c.6-.63 1.6-.27 1.2.7l-4 4.6c-.43.5-.8.4-1.1.1z'/%3e%3c/svg%3e") !important;
        background-repeat: no-repeat;
        background-position: right calc(0.375em + 0.1875rem) center;
        background-size: calc(0.75em + 0.375rem) calc(0.75em + 0.375rem);
    }
    
    .is-invalid {
        border-color: #dc3545 !important;
        background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' fill='none' stroke='%23dc3545' viewBox='0 0 12 12'%3e%3ccircle cx='6' cy='6' r='4.5'/%3e%3cpath stroke-linejoin='round' d='M5.8 3.6h.4L6 6.5z'/%3e%3ccircle cx='6' cy='8.2' r='.6' fill='%23dc3545' stroke='none'/%3e%3c/svg%3e") !important;
        background-repeat: no-repeat;
        background-position: right calc(0.375em + 0.1875rem) center;
        background-size: calc(0.75em + 0.375rem) calc(0.75em + 0.375rem);
    }
    
    .invalid-feedback {
        display: block;
        width: 100%;
        margin-top: 0.25rem;
        font-size: 0.875rem;
        color: #dc3545;
        text-align: right;
    }
    
    .hidden {
        display: none !important;
    }
    
    .fa-spinner {
        animation: spin 1s linear infinite;
    }
    
    @keyframes spin {
        0% { transform: rotate(0deg); }
        100% { transform: rotate(360deg); }
    }
`;
document.head.appendChild(validationStyles);

console.log('🎉 تم تحميل ملف auth.js بنجاح');
