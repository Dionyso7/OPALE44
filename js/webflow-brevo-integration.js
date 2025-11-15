/**
 * Script Webflow Brevo Integration
 * Intercepte la soumission Webflow sans modifier le design
 * Utilise les états natifs .w-form-done / .w-form-fail
 * Envoie vers /api/questionnaire via Brevo API
 */

(function() {
    'use strict';
    
    console.log('🚀 Webflow Brevo Integration chargé');
    
    // Configuration
    const CONFIG = {
        apiEndpoint: 'http://localhost:3001/api/questionnaire',
        debugMode: true,
        formSelector: '#email-form',
        successSelector: '.success-message-2',
        errorSelector: '.error-message-3'
    };

    // Fonction de debug
    function log(message, type = 'info') {
        if (CONFIG.debugMode) {
            console.log(`[WebflowBrevo ${type}] ${message}`);
        }
    }

    // Trouver et configurer le formulaire
    function initForm() {
        const form = document.querySelector(CONFIG.formSelector);
        if (!form) {
            log('❌ Formulaire Webflow non trouvé', 'error');
            return false;
        }

        log('✅ Formulaire Webflow trouvé', 'success');
        
        // S'assurer que les conteneurs d'état Webflow existent
        ensureWebflowContainers(form);
        
        // Intercepter la soumission Webflow
        interceptWebflowSubmission(form);
        
        return true;
    }

    // S'assurer que les conteneurs d'état Webflow existent
    function ensureWebflowContainers(form) {
        const formContainer = form.closest('.contact_form') || form.parentNode;
        
        // Créer les conteneurs si ils n'existent pas
        if (!document.querySelector(CONFIG.successSelector)) {
            const successDiv = document.createElement('div');
            successDiv.className = CONFIG.successSelector.replace('.', '');
            successDiv.style.display = 'none';
            successDiv.innerHTML = '<div>Merci ! Votre demande a été envoyée avec succès.</div>';
            formContainer.appendChild(successDiv);
            log('✅ Conteneur succès Webflow créé', 'success');
        }
        
        if (!document.querySelector(CONFIG.errorSelector)) {
            const errorDiv = document.createElement('div');
            errorDiv.className = CONFIG.errorSelector.replace('.', '');
            errorDiv.style.display = 'none';
            errorDiv.innerHTML = '<div>Oups ! Une erreur s\'est produite. Veuillez réessayer.</div>';
            formContainer.appendChild(errorDiv);
            log('✅ Conteneur erreur Webflow créé', 'success');
        }
    }

    // Intercepter la soumission Webflow
    let isSubmitting = false;

    function setSubmittingState(form, submitting) {
        const submitButton = form.querySelector('input[type="submit"], button[type="submit"]');
        const submitWrapper = form.querySelector('.contact-submit-btn');
        if (submitButton) {
            if (submitting) {
                submitButton.dataset.origValue = submitButton.value;
                const waitText = submitButton.getAttribute('data-wait') || 'Veuillez patienter...';
                submitButton.value = waitText;
                submitButton.setAttribute('disabled', 'true');
            } else {
                if (submitButton.dataset.origValue) submitButton.value = submitButton.dataset.origValue;
                submitButton.removeAttribute('disabled');
            }
        }
        if (submitWrapper) {
            if (submitting) submitWrapper.classList.add('contact-submit-btn--disabled');
            else submitWrapper.classList.remove('contact-submit-btn--disabled');
        }
    }

    function interceptWebflowSubmission(form) {
        // Méthode 1: Intercepter l'événement submit
        form.addEventListener('submit', async function(e) {
            log('🚀 Soumission Webflow interceptée', 'info');
            
            // Empêcher la soumission par défaut de Webflow
            e.preventDefault();
            e.stopImmediatePropagation();
            
            if (isSubmitting) {
                log('⏳ Soumission déjà en cours, ignorée', 'warning');
                return;
            }
            isSubmitting = true;
            setSubmittingState(form, true);
            
            // Traiter le formulaire
            await processForm(form);
            
            isSubmitting = false;
            setSubmittingState(form, false);
        });

        // Méthode 2: Capturer le clic sur le bouton (sécurité)
        const submitButton = form.querySelector('input[type="submit"], button[type="submit"]');
        if (submitButton) {
            submitButton.addEventListener('click', function(e) {
                log('🎯 Clic sur bouton submit détecté', 'info');
                e.stopImmediatePropagation();
                if (isSubmitting) {
                    e.preventDefault();
                }
            }, true); // Use capture phase
        }

        log('✅ Interception Webflow configurée', 'success');
    }

    // Traiter le formulaire
    async function processForm(form) {
        try {
            log('📋 Début du traitement du formulaire', 'info');
            
            // Collecter les données
            const formData = new FormData(form);
            const data = {
                firstName: formData.get('First-Name')?.trim() || '',
                lastName: formData.get('Last-name')?.trim() || '',
                email: formData.get('Email')?.trim() || '',
                phone: formData.get('Phone-number')?.trim() || '',
                message: formData.get('Message')?.trim() || ''
            };

            log(`📧 Données collectées: ${JSON.stringify(data)}`, 'info');

            // Validation
            if (!validateFormData(data)) {
                showWebflowState('error');
                return;
            }

            // Envoyer au serveur
            const response = await sendToServer(data);
            
            if (response.success) {
                log('✅ Formulaire traité avec succès', 'success');
                showWebflowState('success');
                form.reset(); // Réinitialiser le formulaire
            } else {
                log('❌ Erreur du serveur', 'error');
                showWebflowState('error');
            }

        } catch (error) {
            log(`❌ Erreur lors du traitement: ${error.message}`, 'error');
            showWebflowState('error');
        }
    }

    // Validation des données
    function validateFormData(data) {
        const requiredFields = ['firstName', 'lastName', 'email', 'message'];
        
        for (const field of requiredFields) {
            if (!data[field] || data[field].trim() === '') {
                log(`❌ Champ requis manquant: ${field}`, 'error');
                return false;
            }
        }

        // Validation email
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(data.email)) {
            log('❌ Email invalide', 'error');
            return false;
        }

        log('✅ Validation réussie', 'success');
        return true;
    }

    // Envoyer au serveur
    async function sendToServer(data) {
        log('📡 Envoi au serveur...', 'info');
        
        try {
            const response = await fetch(CONFIG.apiEndpoint, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(data)
            });

            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }

            const result = await response.json();
            log(`📨 Réponse serveur: ${JSON.stringify(result)}`, 'info');
            
            return result;

        } catch (error) {
            log(`❌ Erreur réseau: ${error.message}`, 'error');
            throw error;
        }
    }

    // Afficher les états Webflow
    function showWebflowState(state) {
        const successDiv = document.querySelector(CONFIG.successSelector);
        const errorDiv = document.querySelector(CONFIG.errorSelector);
        const form = document.querySelector(CONFIG.formSelector);
        
        // Cacher tous les états
        if (successDiv) successDiv.style.display = 'none';
        if (errorDiv) errorDiv.style.display = 'none';
        
        // Afficher l'état approprié
        if (state === 'success' && successDiv) {
            successDiv.style.display = 'block';
            if (form) form.style.display = 'none';
            log('✅ État succès Webflow affiché', 'success');
        } else if (state === 'error' && errorDiv) {
            errorDiv.style.display = 'block';
            log('❌ État erreur Webflow affiché', 'error');
        }
    }

    // Initialisation
    function init() {
        log('🚀 Initialisation Webflow Brevo Integration', 'info');
        
        // Attendre que le DOM soit prêt
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', initForm);
        } else {
            // DOM déjà prêt
            initForm();
        }
        
        // Backup: forcer l'initialisation après 1 seconde
        setTimeout(() => {
            if (!document.querySelector('.w-form-done[style*="block"]')) {
                log('🔄 Initialisation de secours', 'warning');
                initForm();
            }
        }, 1000);
    }

    // Lancer l'initialisation
    init();
    
})();