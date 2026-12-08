import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

const { data, error } = await resend.emails.send({
  from: "Thomas Boudru <thomas@dealmine.io>",
  to: ["thomas.boudru@hotmail.com"],
  replyTo: "thomas@dealmine.io",
  subject: "Découverte de nouvelles opportunités commerciales",
  text: `Bonjour Nicolas,

Je me permets de vous contacter car je développe actuellement DealMine, une plateforme d'intelligence commerciale destinée aux entreprises B2B.

Notre objectif est de permettre aux équipes commerciales de mieux comprendre leur marché, d'identifier de nouveaux prospects et de détecter des opportunités grâce à une surveillance continue des signaux d'affaires.

Nous préparons actuellement le lancement de la plateforme et je souhaiterais échanger avec quelques professionnels du secteur afin de mieux comprendre leurs besoins.

Seriez-vous disponible pour un échange d'une quinzaine de minutes la semaine prochaine ?

Au plaisir d'échanger avec vous,

Thomas Boudru
Fondateur de DealMine
https://dealmine.io`,
});

if (error) {
  console.error("Email error:", error);
  process.exitCode = 1;
} else {
  console.log("Email sent:", data);
}
