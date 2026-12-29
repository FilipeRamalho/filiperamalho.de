import { MainLayout } from "@frontend/components/Layout";
import ProjectRequestForm from "@frontend/components/ProjectRequestForm";

export default function Contact() {
  return (
    <MainLayout
      pageTitle="Projekt oder Anfrage — Filipe Ramalho"
      description="Erzähle mir von deinem Projekt oder deiner Idee. Deine Anfrage wird auf dem Server gespeichert und bekommt eine zufällige Adresse."
      title="Projekt oder Anfrage."
    >
      <ProjectRequestForm
        className="mt-10 max-w-[62ch] sm:mt-16"
        redirectOnSuccess
        client:load
      />
    </MainLayout>
  );
}
