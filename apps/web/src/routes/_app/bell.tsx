import { createFileRoute } from '@tanstack/react-router';
import { BellDesk } from '#/modules/bell/components/bell-desk';

export const Route = createFileRoute('/_app/bell')({ component: BellDesk });
