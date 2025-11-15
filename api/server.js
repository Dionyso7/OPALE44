// Serveur backend avec Brevo (Sendinblue) pour WebCraft Pro
const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
const port = process.env.PORT || 3001;

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Configuration Brevo (Sendinblue)
const SibApiV3Sdk = require('sib-api-v3-sdk');
const defaultClient = SibApiV3Sdk.ApiClient.instance;

// Configuration de l'API Brevo
const apiKey = defaultClient.authentications['api-key'];
apiKey.apiKey = process.env.BREVO_API_KEY;

const apiInstance = new SibApiV3Sdk.TransactionalEmailsApi();

// Route pour la page d'accueil
app.get('/', (req, res) => {
  res.json({ 
    message: '✅ Serveur WebCraft Pro avec Brevo est opérationnel!',
    timestamp: new Date().toISOString()
  });
});

// Route pour le formulaire de contact
app.post('/api/contact', async (req, res) => {
  try {
    console.log('📧 Formulaire de contact reçu:', req.body);

    // Validation des données
    const { firstName, lastName, email, phone, message } = req.body;

    if (!firstName || !lastName || !email || !message) {
      return res.status(400).json({ 
        error: '❌ Tous les champs obligatoires doivent être remplis' 
      });
    }

    // Validation de l'email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ 
        error: '❌ Adresse email invalide' 
      });
    }

    // Préparation de l'email
    const sendSmtpEmail = new SibApiV3Sdk.SendSmtpEmail();
    
    // Expéditeur - utilise l'email du client qui remplit le formulaire
    // Cela permet de répondre directement au client
    sendSmtpEmail.sender = { 
      name: `${firstName} ${lastName}`, 
      email: email 
    };
    
    // Destinataire
    sendSmtpEmail.to = [{ 
      email: process.env.EMAIL_RECEIVER || 'contact@webcraftpro.fr',
      name: 'WebCraft Pro'
    }];
    
    // Répondre à
    sendSmtpEmail.replyTo = { 
      email: email, 
      name: `${firstName} ${lastName}` 
    };
    
    // Objet et contenu
    sendSmtpEmail.subject = `🚀 Nouvelle demande de site web - ${firstName} ${lastName}`;
    
    sendSmtpEmail.htmlContent = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f8f9fa;">
        <div style="background-color: white; padding: 30px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
          <h2 style="color: #2563eb; margin-bottom: 20px;">🚀 Nouvelle demande de site web !</h2>
          
          <div style="background-color: #f1f5f9; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
            <h3 style="color: #1e293b; margin-bottom: 15px;">Informations du client</h3>
            <p style="margin: 8px 0;"><strong>Nom complet:</strong> ${firstName} ${lastName}</p>
            <p style="margin: 8px 0;"><strong>Email:</strong> <a href="mailto:${email}" style="color: #2563eb;">${email}</a></p>
            ${phone ? `<p style="margin: 8px 0;"><strong>Téléphone:</strong> <a href="tel:${phone}" style="color: #2563eb;">${phone}</a></p>` : ''}
          </div>
          
          <div style="background-color: #fef3c7; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
            <h3 style="color: #92400e; margin-bottom: 10px;">📋 Description du projet</h3>
            <p style="line-height: 1.6; margin: 0; white-space: pre-wrap;">${message}</p>
          </div>
          
          <div style="background-color: #dcfce7; padding: 15px; border-radius: 8px; text-align: center;">
            <p style="margin: 0; color: #166534; font-weight: bold;">💰 Budget client : 300€</p>
          </div>
          
          <div style="margin-top: 30px; padding-top: 20px; border-top: 2px solid #e2e8f0; text-align: center;">
            <p style="color: #64748b; font-size: 14px;">Formulaire de contact WebCraft Pro</p>
            <p style="color: #64748b; font-size: 12px;">Reçu le ${new Date().toLocaleString('fr-FR')}</p>
          </div>
        </div>
      </div>
    `;

    // Envoi de l'email
    const response = await apiInstance.sendTransacEmail(sendSmtpEmail);
    
    console.log('✅ Email envoyé avec succès via Brevo!');
    console.log('📧 ID du message:', response.messageId);
    
    res.json({ 
      success: true, 
      message: '✅ Votre demande a été envoyée avec succès ! Nous vous contacterons dans les 24h.',
      messageId: response.messageId 
    });

  } catch (error) {
    console.error('❌ Erreur lors de l\'envoi de l\'email via Brevo:');
    console.error(error);
    
    let errorMessage = 'Erreur lors de l\'envoi du message';
    
    if (error.response && error.response.body) {
      errorMessage = error.response.body.message || errorMessage;
    }
    
    res.status(500).json({ 
      error: errorMessage,
      details: 'Une erreur est survenue. Veuillez réessayer ou nous contacter directement.'
    });
  }
});

// Route de test
app.get('/api/test', (req, res) => {
  res.json({ 
    message: '✅ Serveur WebCraft Pro avec Brevo fonctionne!',
    brevo_configured: !!process.env.BREVO_API_KEY,
    sender_email: 'Dynamique (email du client)',
    receiver_email: process.env.EMAIL_RECEIVER
  });
});

// Démarrage du serveur
app.listen(port, () => {
  console.log(`🚀 Serveur backend WebCraft Pro démarré sur le port ${port}`);
  console.log(`📧 Configuration Brevo: ${process.env.BREVO_API_KEY ? '✅ Configurée' : '❌ Non configurée'}`);
  console.log(`📨 Email expéditeur: Dynamique (email du client)`);
  console.log(`📬 Destinataire: ${process.env.EMAIL_RECEIVER || 'Non défini'}`);
});