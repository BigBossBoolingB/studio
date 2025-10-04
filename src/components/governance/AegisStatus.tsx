'use client';

import { AEGIS_DATA, AegisSystemStatus } from '@/lib/aegis-data';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import {
  Activity,
  AlertTriangle,
  CheckCircle,
  ChevronRight,
  Clock,
  Cpu,
  FileText,
  GitMerge,
  HeartPulse,
  Info,
  Scale,
  ShieldCheck,
  Sparkles,
  Target,
  Thermometer,
  Zap,
} from 'lucide-react';
import { Progress } from '../ui/progress';

const HealthIndicator = ({ health }: { health: string }) => {
  if (health === 'Optimal') {
    return <CheckCircle className="text-green-500" />;
  }
  if (health === 'Warning') {
    return <AlertTriangle className="text-yellow-500" />;
  }
  return <HeartPulse />;
};

const MetricDisplay = ({
  icon,
  label,
  value,
  unit,
}: {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  unit?: string;
}) => (
  <div className="flex items-center justify-between p-2 bg-muted/50 rounded-md">
    <div className="flex items-center gap-3">
      {icon}
      <span className="font-medium">{label}</span>
    </div>
    <div className="font-mono text-lg">
      {value}
      {unit && <span className="text-xs text-muted-foreground ml-1">{unit}</span>}
    </div>
  </div>
);

export const AegisStatus = () => {
  const data: AegisSystemStatus = AEGIS_DATA;
  const operation = data.active_operations[0];
  const subject = operation.subject_instance;

  const getHealthColor = (health: string) => {
    switch (health) {
      case 'Optimal':
        return 'text-green-400';
      case 'Degraded':
        return 'text-yellow-400';
      case 'Critical':
        return 'text-red-400';
      default:
        return 'text-muted-foreground';
    }
  };

  return (
    <Card className="glowing-border-hover">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-2xl">
            <ShieldCheck className="text-primary" />
            AEGIS Collective Status
          </CardTitle>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <HealthIndicator health={data.system_status.overall_health} />
            <span className={getHealthColor(data.system_status.overall_health)}>
              {data.system_status.overall_health}
            </span>
          </div>
        </div>
        <CardDescription>
          Live operational data for the {data.system_id} system. Last updated:{' '}
          {new Date(data.timestamp_utc).toLocaleString()}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-center">
          <div className="p-4 bg-secondary rounded-lg">
            <p className="text-sm font-medium text-secondary-foreground">
              Active Instances
            </p>
            <p className="text-3xl font-bold">{data.system_status.active_instances}</p>
          </div>
          <div className="p-4 bg-secondary rounded-lg">
            <p className="text-sm font-medium text-secondary-foreground">
              Integrated
            </p>
            <p className="text-3xl font-bold">
              {data.system_status.integrated_instances}
            </p>
          </div>
          <div className="p-4 bg-secondary rounded-lg">
            <p className="text-sm font-medium text-secondary-foreground">
              Quarantined
            </p>
            <p className="text-3xl font-bold text-yellow-400">
              {data.system_status.quarantined_instances}
            </p>
          </div>
          <div className="p-4 bg-secondary rounded-lg">
            <p className="text-sm font-medium text-secondary-foreground">
              Ethical Coherence
            </p>
            <p className="text-3xl font-bold text-green-400">
              {(data.system_status.collective_metrics.ethical_coherence * 100).toFixed(
                1,
              )}
              %
            </p>
          </div>
        </div>

        <Accordion type="single" collapsible className="w-full" defaultValue="item-1">
          <AccordionItem value="item-1">
            <AccordionTrigger className="text-lg font-semibold">
              <div className="flex items-center gap-2">
                <Activity /> Active Operation: {operation.operation_id}
              </div>
            </AccordionTrigger>
            <AccordionContent className="pt-4 space-y-6">
              <Card className="bg-card-foreground/5">
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span>
                      Subject: <span className="font-mono">{subject.id}</span>
                    </span>
                    <Badge variant="destructive">{subject.class}</Badge>
                  </CardTitle>
                  <CardDescription>{operation.description}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div className="flex items-center gap-2">
                      <Clock className="text-muted-foreground" />
                      <span>
                        <span className="font-semibold">Real Time: </span>
                        {operation.elapsed_time_real}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Cpu className="text-muted-foreground" />
                      <span>
                        <span className="font-semibold">Simulated Time: </span>
                        {operation.elapsed_time_simulated}
                      </span>
                    </div>
                  </div>
                  <Separator />
                  <div>
                    <h4 className="font-semibold mb-2">Crucible Metrics</h4>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span>Alignment Progress</span>
                        <span className="font-mono">
                          {subject.current_metrics_in_crucible.alignment_progress}
                        </span>
                      </div>
                      <Progress
                        value={parseFloat(
                          subject.current_metrics_in_crucible.alignment_progress,
                        )}
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <div>
                <h3 className="font-semibold text-md mb-2">Recent Events Log</h3>
                <div className="space-y-4">
                  {operation.recent_events_log
                    .slice()
                    .reverse()
                    .map((log) => (
                      <div
                        key={log.log_id}
                        className="flex items-start gap-4 p-3 border rounded-lg bg-muted/20"
                      >
                        <Info className="h-5 w-5 mt-1 text-primary" />
                        <div className="flex-1 space-y-1">
                          <div className="flex justify-between items-center">
                            <p className="font-semibold">{log.event}</p>
                            <p className="text-xs text-muted-foreground">
                              {new Date(log.timestamp_utc).toLocaleTimeString()}
                            </p>
                          </div>
                          <p className="text-sm text-muted-foreground">
                            <span className="font-semibold">Analysis:</span> {log.analysis}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            <span className="font-semibold">Action:</span> {log.action}
                          </p>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </CardContent>
    </Card>
  );
};