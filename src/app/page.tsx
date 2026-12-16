import { Hero } from "@/components/Hero";
import { About } from "@/components/About";
import { Skills } from "@/components/Skills";
import { Experience } from "@/components/Experience";
import { Projects } from "@/components/Projects";
import { Contact } from "@/components/Contact";
import { Footer } from "@/components/Footer";
import { fetchPageData } from "@/lib/home-data";

export default async function Home() {
  const { skills, experiences, projects } = await fetchPageData();

  return (
    <main className="w-full min-w-0">
      <Hero />
      <About />
      <Skills initialData={skills} />
      <Experience initialData={experiences} />
      <Projects initialData={projects} />
      <Contact />
      <Footer />
    </main>
  );
}
