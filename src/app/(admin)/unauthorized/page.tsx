import PageLayout from '~/components/layout/PageLayout';

export default function UnauthorizedPage() {
  return (
    <PageLayout routeKey="" title="" description="">
      <div className="flex flex-col items-center justify-center h-full">
        <h1 className="text-4xl font-semibold text-gray-800">Não Autorizado</h1>
        <p className="text-gray-600">Você não tem permissão para acessar esta página.</p>
      </div>
    </PageLayout>
  );
}
