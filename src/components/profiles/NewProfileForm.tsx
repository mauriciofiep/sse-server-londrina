'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createProfileAction } from '~/app/actions/profiles';
import {
  Button,
  Input,
  Label,
  Checkbox,
  Dialog,
  DialogHeader,
  DialogTitle,
  DialogContent,
  DialogFooter,
  Card,
  Separator,
} from '@/components/ui';
import { useTransition } from 'react';

import { createProfileSchema } from '~/validations/profiles';

import { NewProfileFormProps } from '~/interfaces/profiles';

import { ROUTES } from '~/configs/routes';

export function NewProfileForm({ groupedPermissions }: NewProfileFormProps) {
  const [name, setName] = useState('');
  const [selectedPermissions, setSelectedPermissions] = useState<string[]>([]);
  const [errorMessage, setErrorMessage] = useState('');
  const [isPending, startTransition] = useTransition();

  const router = useRouter();

  const handleTogglePermission = (permName: string) => {
    setSelectedPermissions((prev) =>
      prev.includes(permName) ? prev.filter((p) => p !== permName) : [...prev, permName],
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    const validation = createProfileSchema.safeParse({ name, permissions: selectedPermissions });
    if (!validation.success) {
      const firstError = validation.error.issues[0]?.message || 'Erro de validação';
      setErrorMessage(firstError);
      return;
    }

    startTransition(async () => {
      const result = await createProfileAction({ name, permissions: selectedPermissions });
      if (!result.success) {
        setErrorMessage(result.error || 'Erro ao criar perfil');
        return;
      }
      router.push(ROUTES.PROFILES);
    });
  };

  return (
    <Card className="p-4">
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <Label htmlFor="profileName">Nome do Perfil*</Label>
          <Input
            id="profileName"
            placeholder="Digite o Nome do Perfil"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="mt-2 w-full"
          />
        </div>

        <Separator />

        <div>
          <h2 className="text-lg font-bold mb-2">PERMISSÕES DE ACESSO</h2>
          <p className="text-sm text-gray-600 mb-4">Funcionalidades Acessíveis*</p>

          {/* Container com scrollbar */}
          <div className="overflow-auto max-h-[50vh] pr-2">
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-3 gap-8">
              {groupedPermissions.map((group) => (
                <div key={group.group_identifier}>
                  <h3 className="font-bold mb-2">{group.group}</h3>
                  {/* Aumentando o espaço vertical entre permissões */}
                  <div className="space-y-3">
                    {group.permissions.map((perm) => (
                      <div key={perm.name} className="flex items-center space-x-2">
                        {/* Ajustando tamanho do checkbox */}
                        <Checkbox
                          checked={selectedPermissions.includes(perm.name)}
                          onCheckedChange={() => handleTogglePermission(perm.name)}
                          id={perm.name}
                          className="h-5 w-5" // torna o checkbox um pouco maior
                        />
                        {/* Reduzindo o tamanho da fonte do label */}
                        <Label htmlFor={perm.name} className="text-sm">
                          {perm.label}
                        </Label>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="flex justify-end space-x-4">
          <Button
            variant="outline"
            type="button"
            onClick={() => router.push(ROUTES.PROFILES)}
            disabled={isPending}
          >
            Cancelar
          </Button>
          <Button type="submit" disabled={isPending}>
            Salvar
          </Button>
        </div>
      </form>

      <Dialog open={!!errorMessage} onOpenChange={(open) => !open && setErrorMessage('')}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Erro</DialogTitle>
          </DialogHeader>
          <p>{errorMessage}</p>
          <DialogFooter>
            <Button onClick={() => setErrorMessage('')}>Fechar</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
}
