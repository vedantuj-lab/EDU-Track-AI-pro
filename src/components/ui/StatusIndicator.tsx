import React from 'react';
import { AlertTriangle, CheckCircle2, Clock, GraduationCap } from 'lucide-react';
import { StudentStatus } from '../../types/student';

interface StatusIndicatorProps {
  status: StudentStatus;
}

export const StatusIndicator: React.FC<StatusIndicatorProps> = ({ status }) => {
  switch (status) {
    case 'Active':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-400 whitespace-nowrap">
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
          <span>Active</span>
        </span>
      );
    case 'On Leave':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-700 dark:text-amber-400 whitespace-nowrap">
          <Clock className="h-3.5 w-3.5 shrink-0" />
          <span>On Leave</span>
        </span>
      );
    case 'Probation':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-rose-700 dark:text-rose-400 whitespace-nowrap">
          <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
          <span>Probation</span>
        </span>
      );
    case 'Graduated':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-cyan-700 dark:text-cyan-400 whitespace-nowrap">
          <GraduationCap className="h-3.5 w-3.5 shrink-0" />
          <span>Graduated</span>
        </span>
      );
  }
};
