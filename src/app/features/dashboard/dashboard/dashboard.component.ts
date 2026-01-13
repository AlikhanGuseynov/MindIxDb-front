import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {SafeHtmlPipe} from 'primeng/menu';
import {ButtonModule} from 'primeng/button';
import {InputTextModule} from 'primeng/inputtext';

interface QuickStat {
  label: string;
  value: string;
  icon: string;
  trend?: string;
  trendUp?: boolean;
}

interface Activity {
  id: string;
  type: 'query' | 'script' | 'schema';
  description: string;
  user: string;
  timestamp: Date;
  status: 'success' | 'error' | 'pending';
  avatar: string;
}

interface SavedScript {
  id: string;
  title: string;
  description: string;
  lastRun: Date;
  favorite: boolean;
  author: string;
}

interface ScheduledReport {
  id: string;
  title: string;
  frequency: string;
  recipients: string[];
  nextRun: Date;
  status: 'active' | 'paused';
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, SafeHtmlPipe, ButtonModule, InputTextModule],
  templateUrl: './dashboard.component.html',
  styles: []
})
export class DashboardComponent implements OnInit {
  aiQuery = '';

  suggestions = [
    'Show sales for this month',
    'Top 5 products by revenue',
    'Find anomalies in user behavior',
    'Weekly growth trends'
  ];

  quickStats: QuickStat[] = [
    {
      label: 'Total Tables',
      value: '24',
      icon: '<svg class="w-6 h-6 text-dark-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2H5a2 2 0 00-2-2z"></path><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 5a2 2 0 012-2h4a2 2 0 012 2v2H8V5z"></path></svg>',
      trend: '+2 this week',
      trendUp: true
    },
    {
      label: 'Total Rows',
      value: '1.2M',
      icon: '<svg class="w-6 h-6 text-dark-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"></path></svg>',
      trend: '+15.3K today',
      trendUp: true
    },
    {
      label: 'Last Sync',
      value: '5 min ago',
      icon: '<svg class="w-6 h-6 text-dark-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>'
    },
    {
      label: 'Database Size',
      value: '2.4 GB',
      icon: '<svg class="w-6 h-6 text-dark-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4"></path></svg>',
      trend: '+12MB this week',
      trendUp: true
    }
  ];

  recentActivities: Activity[] = [
    {
      id: '1',
      type: 'query',
      description: 'Executed sales analysis query',
      user: 'John Doe',
      timestamp: new Date(Date.now() - 1000 * 60 * 5),
      status: 'success',
      avatar: 'JD'
    },
    {
      id: '2',
      type: 'script',
      description: 'Updated "Monthly Report" script',
      user: 'Sarah Wilson',
      timestamp: new Date(Date.now() - 1000 * 60 * 30),
      status: 'success',
      avatar: 'SW'
    },
    {
      id: '3',
      type: 'schema',
      description: 'Added new table "user_sessions"',
      user: 'Mike Chen',
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2),
      status: 'success',
      avatar: 'MC'
    },
    {
      id: '4',
      type: 'query',
      description: 'Query timeout on large dataset',
      user: 'Alex Kumar',
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 4),
      status: 'error',
      avatar: 'AK'
    }
  ];

  savedScripts: SavedScript[] = [
    {
      id: '1',
      title: 'Monthly Sales Report',
      description: 'Comprehensive monthly sales analysis with trends',
      lastRun: new Date(Date.now() - 1000 * 60 * 60 * 2),
      favorite: true,
      author: 'John Doe'
    },
    {
      id: '2',
      title: 'User Engagement Metrics',
      description: 'Daily active users and engagement statistics',
      lastRun: new Date(Date.now() - 1000 * 60 * 60 * 12),
      favorite: false,
      author: 'Sarah Wilson'
    },
    {
      id: '3',
      title: 'Product Performance',
      description: 'Top performing products by revenue and units',
      lastRun: new Date(Date.now() - 1000 * 60 * 60 * 24),
      favorite: true,
      author: 'Mike Chen'
    },
    {
      id: '4',
      title: 'Customer Segmentation',
      description: 'Customer behavior and segmentation analysis',
      lastRun: new Date(Date.now() - 1000 * 60 * 60 * 48),
      favorite: false,
      author: 'Alex Kumar'
    }
  ];

  scheduledReports: ScheduledReport[] = [
    {
      id: '1',
      title: 'Weekly Sales Summary',
      frequency: 'Weekly',
      recipients: ['team@company.com'],
      nextRun: new Date(Date.now() + 1000 * 60 * 60 * 24 * 2),
      status: 'active'
    },
    {
      id: '2',
      title: 'Monthly Revenue Report',
      frequency: 'Monthly',
      recipients: ['executives@company.com'],
      nextRun: new Date(Date.now() + 1000 * 60 * 60 * 24 * 15),
      status: 'active'
    },
    {
      id: '3',
      title: 'Daily User Metrics',
      frequency: 'Daily',
      recipients: ['product@company.com'],
      nextRun: new Date(Date.now() + 1000 * 60 * 60 * 18),
      status: 'paused'
    }
  ];

  ngOnInit() {
    // Component initialization
  }

  formatTime(date: Date): string {
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (diffInSeconds < 60) {
      return 'just now';
    } else if (diffInSeconds < 3600) {
      const minutes = Math.floor(diffInSeconds / 60);
      return `${minutes}m ago`;
    } else if (diffInSeconds < 86400) {
      const hours = Math.floor(diffInSeconds / 3600);
      return `${hours}h ago`;
    } else {
      const days = Math.floor(diffInSeconds / 86400);
      return `${days}d ago`;
    }
  }

  getStatusColor(status: string): string {
    switch (status) {
      case 'success':
        return 'bg-green-500';
      case 'error':
        return 'bg-red-500';
      case 'pending':
        return 'bg-yellow-500';
      default:
        return 'bg-gray-500';
    }
  }
}
