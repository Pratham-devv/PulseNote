import { Card, CardContent, Stack, Skeleton, Box } from '@mui/material';

export default function PostSkeleton() {
  return (
    <Card>
      <CardContent sx={{ p: 2.5 }}>
        <Stack direction="row" spacing={1.5} alignItems="center" mb={2}>
          <Skeleton variant="circular" width={42} height={42} />
          <Box sx={{ flex: 1 }}>
            <Skeleton variant="text" width="32%" height={20} />
            <Skeleton variant="text" width="18%" height={16} />
          </Box>
        </Stack>
        <Skeleton variant="text" width="95%" height={20} />
        <Skeleton variant="text" width="70%" height={20} sx={{ mb: 1.5 }} />
        <Skeleton variant="rounded" width="100%" height={180} sx={{ borderRadius: 2.5 }} />
        <Stack direction="row" spacing={3} mt={2}>
          <Skeleton variant="text" width={60} height={24} />
          <Skeleton variant="text" width={72} height={24} />
        </Stack>
      </CardContent>
    </Card>
  );
}
