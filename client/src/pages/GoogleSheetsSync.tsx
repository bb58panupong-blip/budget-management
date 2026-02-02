import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, CheckCircle, AlertCircle } from 'lucide-react';
import { trpc } from '@/lib/trpc';
import { useAuth } from '@/_core/hooks/useAuth';

export default function GoogleSheetsSync() {
  const { user } = useAuth();
  const [syncStatus, setSyncStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');

  const syncAllMutation = trpc.googleSheets.syncAll.useMutation({
    onSuccess: (data) => {
      setSyncStatus('success');
      setMessage(
        `Sync successful! Projects: ${data.data.projects}, Activities: ${data.data.activities}, Requests: ${data.data.requests}, Users: ${data.data.users}`
      );
    },
    onError: (error) => {
      setSyncStatus('error');
      setMessage(error.message);
    },
  });

  const syncProjectsMutation = trpc.googleSheets.syncProjects.useMutation({
    onSuccess: (data) => {
      setSyncStatus('success');
      setMessage(`${data.message} (${data.count} records)`);
    },
    onError: (error) => {
      setSyncStatus('error');
      setMessage(error.message);
    },
  });

  const syncActivitiesMutation = trpc.googleSheets.syncActivities.useMutation({
    onSuccess: (data) => {
      setSyncStatus('success');
      setMessage(`${data.message} (${data.count} records)`);
    },
    onError: (error) => {
      setSyncStatus('error');
      setMessage(error.message);
    },
  });

  const syncRequestsMutation = trpc.googleSheets.syncRequests.useMutation({
    onSuccess: (data) => {
      setSyncStatus('success');
      setMessage(`${data.message} (${data.count} records)`);
    },
    onError: (error) => {
      setSyncStatus('error');
      setMessage(error.message);
    },
  });

  const syncUsersMutation = trpc.googleSheets.syncUsers.useMutation({
    onSuccess: (data) => {
      setSyncStatus('success');
      setMessage(`${data.message} (${data.count} records)`);
    },
    onError: (error) => {
      setSyncStatus('error');
      setMessage(error.message);
    },
  });

  const handleSyncAll = async () => {
    setSyncStatus('loading');
    setMessage('');
    await syncAllMutation.mutateAsync();
  };

  const handleSyncProjects = async () => {
    setSyncStatus('loading');
    setMessage('');
    await syncProjectsMutation.mutateAsync();
  };

  const handleSyncActivities = async () => {
    setSyncStatus('loading');
    setMessage('');
    await syncActivitiesMutation.mutateAsync();
  };

  const handleSyncRequests = async () => {
    setSyncStatus('loading');
    setMessage('');
    await syncRequestsMutation.mutateAsync();
  };

  const handleSyncUsers = async () => {
    setSyncStatus('loading');
    setMessage('');
    await syncUsersMutation.mutateAsync();
  };

  if (user?.role !== 'admin') {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>Access Denied</CardTitle>
            <CardDescription>Only administrators can access this page</CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Google Sheets Sync</h1>
        <p className="text-gray-600 mt-2">
          Sync your budget management data with Google Sheets for backup and analysis
        </p>
      </div>

      {/* Status Message */}
      {message && (
        <Card className={syncStatus === 'success' ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'}>
          <CardContent className="pt-6 flex items-start gap-3">
            {syncStatus === 'success' ? (
              <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
            ) : (
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
            )}
            <p className={syncStatus === 'success' ? 'text-green-800' : 'text-red-800'}>{message}</p>
          </CardContent>
        </Card>
      )}

      {/* Sync All */}
      <Card>
        <CardHeader>
          <CardTitle>Sync All Data</CardTitle>
          <CardDescription>Sync all projects, activities, requests, and users to Google Sheets</CardDescription>
        </CardHeader>
        <CardContent>
          <Button
            onClick={handleSyncAll}
            disabled={syncStatus === 'loading'}
            className="w-full"
            size="lg"
          >
            {syncStatus === 'loading' ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Syncing...
              </>
            ) : (
              'Sync All Data'
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Individual Sync Options */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Projects</CardTitle>
            <CardDescription>Sync project data only</CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              onClick={handleSyncProjects}
              disabled={syncStatus === 'loading'}
              variant="outline"
              className="w-full"
            >
              {syncStatus === 'loading' ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Syncing...
                </>
              ) : (
                'Sync Projects'
              )}
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Activities</CardTitle>
            <CardDescription>Sync activity data only</CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              onClick={handleSyncActivities}
              disabled={syncStatus === 'loading'}
              variant="outline"
              className="w-full"
            >
              {syncStatus === 'loading' ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Syncing...
                </>
              ) : (
                'Sync Activities'
              )}
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Requests</CardTitle>
            <CardDescription>Sync request data only</CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              onClick={handleSyncRequests}
              disabled={syncStatus === 'loading'}
              variant="outline"
              className="w-full"
            >
              {syncStatus === 'loading' ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Syncing...
                </>
              ) : (
                'Sync Requests'
              )}
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Users</CardTitle>
            <CardDescription>Sync user data only</CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              onClick={handleSyncUsers}
              disabled={syncStatus === 'loading'}
              variant="outline"
              className="w-full"
            >
              {syncStatus === 'loading' ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Syncing...
                </>
              ) : (
                'Sync Users'
              )}
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Info */}
      <Card className="bg-blue-50 border-blue-200">
        <CardHeader>
          <CardTitle className="text-lg">Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-gray-700">
          <p>
            <strong>Sheet ID:</strong> 1lLJBHaXO6Qxiwf4nWtYcSpWeqc3COIZjwVKfFgNeIVY
          </p>
          <p>
            <strong>Sync Type:</strong> One-way (from system to Google Sheets)
          </p>
          <p>
            <strong>Last Updated:</strong> {new Date().toLocaleString('th-TH')}
          </p>
          <p className="text-xs text-gray-600 mt-4">
            Note: This sync is one-way from the system to Google Sheets. Changes made in Google Sheets will not be reflected in the system.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
