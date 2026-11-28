import { Metadata } from 'next';
import { ProjectsPage } from '@/components/dashboard/projects';

export const metadata: Metadata = {
  title: 'Projects',
  description: 'Manage your testing projects and configurations',
};

export default function ProjectsPageWrapper() {
  return (
    <ProjectsPage />
  );
}