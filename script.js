// Supabase Configuration
// IMPORTANT: Replace these with your actual Supabase credentials
const SUPABASE_URL = 'https://ufwbljcjtiajypomwmbp.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_2ltPSsNoMoV51uxxOsTaUA__cueL-3J';

// Initialize Supabase client
const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Form handling
document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('surveyForm');
    const submitBtn = form.querySelector('.submit-btn');
    
    form.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        // Validate form
        if (!form.checkValidity()) {
            alert('Please complete all required fields marked with *');
            return;
        }
        
        // Disable submit button and show loading state
        submitBtn.disabled = true;
        submitBtn.textContent = 'Submitting...';
        
        try {
            // Collect form data
            const formData = collectFormData();
            
            // Add timestamp
            formData.submitted_at = new Date().toISOString();
            
            // Insert data into Supabase
            const { data, error } = await supabase
                .from('survey_responses')
                .insert([formData]);
            
            if (error) {
                throw error;
            }
            
            // Show success message
            form.style.display = 'none';
            document.getElementById('thankYou').style.display = 'block';
            
            // Scroll to top
            window.scrollTo({ top: 0, behavior: 'smooth' });
            
        } catch (error) {
            console.error('Error submitting survey:', error);
            alert('There was an error submitting your survey. Please try again or contact the research team.');
            
            // Re-enable submit button
            submitBtn.disabled = false;
            submitBtn.textContent = 'Submit Survey';
        }
    });
});

function collectFormData() {
    const formData = {};
    const form = document.getElementById('surveyForm');
    
    // Part A: Demographics
    formData.age = getRadioValue('age');
    formData.gender = getRadioValue('gender');
    formData.experience = getRadioValue('experience');
    formData.institution = getRadioValue('institution');
    formData.institution_other = form.institution_other?.value || null;
    formData.discipline = getRadioValue('discipline');
    formData.discipline_other = form.discipline_other?.value || null;
    formData.english_proficiency = parseInt(getRadioValue('english_proficiency'));
    formData.language_instruction = getRadioValue('language_instruction');
    formData.language_instruction_other = form.language_instruction_other?.value || null;
    
    // AI Use Context
    formData.ai_duration = getRadioValue('ai_duration');
    formData.ai_frequency = getRadioValue('ai_frequency');
    formData.ai_tools = getCheckboxValues('ai_tools');
    formData.ai_tools_other = form.ai_tools_other?.value || null;
    
    // Part B: Traditional Emotion Regulation
    for (let i = 1; i <= 6; i++) {
        formData[`trad_er_${i}`] = parseInt(getRadioValue(`trad_er_${i}`));
    }
    
    // Part B: AI-Mediated Emotion Regulation
    for (let i = 7; i <= 16; i++) {
        formData[`ai_er_${i}`] = parseInt(getRadioValue(`ai_er_${i}`));
    }
    
    // Part C: Scenario 1
    formData.s1_colleague = parseInt(getRadioValue('s1_colleague'));
    formData.s1_ai_process = parseInt(getRadioValue('s1_ai_process'));
    formData.s1_ai_strategies = parseInt(getRadioValue('s1_ai_strategies'));
    formData.s1_private = parseInt(getRadioValue('s1_private'));
    formData.s1_purpose = getCheckboxValues('s1_purpose');
    
    // Part C: Scenario 2
    formData.s2_colleague = parseInt(getRadioValue('s2_colleague'));
    formData.s2_ai_cultural = parseInt(getRadioValue('s2_ai_cultural'));
    formData.s2_ai_draft = parseInt(getRadioValue('s2_ai_draft'));
    formData.s2_suppress = parseInt(getRadioValue('s2_suppress'));
    formData.s2_purpose = getCheckboxValues('s2_purpose');
    
    // Part C: Scenario 3
    formData.s3_colleague = parseInt(getRadioValue('s3_colleague'));
    formData.s3_ai_process = parseInt(getRadioValue('s3_ai_process'));
    formData.s3_ai_linguistic = parseInt(getRadioValue('s3_ai_linguistic'));
    formData.s3_internalize = parseInt(getRadioValue('s3_internalize'));
    formData.s3_purpose = getCheckboxValues('s3_purpose');
    
    // Part D: Comparative Evaluation
    for (let i = 1; i <= 5; i++) {
        formData[`comp_ai_${i}`] = parseInt(getRadioValue(`comp_ai_${i}`));
        formData[`comp_human_${i}`] = parseInt(getRadioValue(`comp_human_${i}`));
    }
    
    // Part D: Relational Perception
    for (let i = 1; i <= 5; i++) {
        formData[`relational_${i}`] = parseInt(getRadioValue(`relational_${i}`));
    }
    
    // Part E: Integration Patterns
    formData.seq_before = getRadioValue('seq_before');
    formData.seq_after = getRadioValue('seq_after');
    formData.seq_ai_provides = form.seq_ai_provides.value || null;
    formData.seq_colleagues_provides = form.seq_colleagues_provides.value || null;
    
    // Part E: Concerns
    for (let i = 1; i <= 5; i++) {
        formData[`concern_${i}`] = parseInt(getRadioValue(`concern_${i}`));
    }
    
    // Part F: Well-being
    for (let i = 1; i <= 4; i++) {
        formData[`wellbeing_${i}`] = parseInt(getRadioValue(`wellbeing_${i}`));
    }
    
    // Part F: Efficacy
    for (let i = 1; i <= 4; i++) {
        formData[`efficacy_${i}`] = parseInt(getRadioValue(`efficacy_${i}`));
    }
    
    // Part G: Open Response
    formData.open_1 = form.open_1.value || null;
    formData.open_2 = form.open_2.value || null;
    formData.open_3 = form.open_3.value || null;
    
    return formData;
}

function getRadioValue(name) {
    const radio = document.querySelector(`input[name="${name}"]:checked`);
    return radio ? radio.value : null;
}

function getCheckboxValues(name) {
    const checkboxes = document.querySelectorAll(`input[name="${name}"]:checked`);
    return Array.from(checkboxes).map(cb => cb.value);
}

// Progress tracking (optional enhancement)
function updateProgress() {
    const form = document.getElementById('surveyForm');
    const requiredFields = form.querySelectorAll('[required]');
    let completed = 0;
    
    requiredFields.forEach(field => {
        if (field.type === 'radio') {
            if (document.querySelector(`input[name="${field.name}"]:checked`)) {
                completed++;
            }
        } else if (field.value) {
            completed++;
        }
    });
    
    const percentage = Math.round((completed / requiredFields.length) * 100);
    return percentage;
}