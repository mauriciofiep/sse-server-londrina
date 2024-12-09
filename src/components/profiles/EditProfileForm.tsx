'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { updateProfileAction } from '~/app/actions/profiles';
import { useTransition } from 'react';
import { updateProfileSchema } from '~/validations/profiles';
import { EditProfileFormProps } from '~/interfaces/profiles';
import { ROUTES } from '~/configs/routes';

import {
  Button,
  Input,
  Label,
  Checkbox,
  Dialog,
  DialogHeader,
  DialogFooter,
  DialogTitle,
  DialogContent,
  Card,
  Separator,
  Toggle,
} from '@/components/ui';

export function EditProfileForm({
  groupedPermissions,
  profileData,
  readOnly = false,
}: EditProfileFormProps) {
  const [name, setName] = useState(profileData.name);
  const [status, setStatus] = useState(profileData.status); // 1 = ativo, 0 = inativo
  const initialPermissions = profileData.permissions.map((p) => p.name);
  const [selectedPermissions, setSelectedPermissions] = useState<string[]>(initialPermissions);
  const [errorMessage, setErrorMessage] = useState('');
  const [isPending, startTransition] = useTransition();

  const router = useRouter();

  const handleTogglePermission = (permName: string) => {
    if (readOnly) return;
    setSelectedPermissions((prev) =>
      prev.includes(permName) ? prev.filter((p) => p !== permName) : [...prev, permName],
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (readOnly) return;
    setErrorMessage('');

    const validation = updateProfileSchema.safeParse({
      name,
      status,
      permissions: selectedPermissions,
    });
    if (!validation.success) {
      const firstError = validation.error.issues[0]?.message || 'Erro de validação';
      setErrorMessage(firstError);
      return;
    }

    startTransition(async () => {
      const result = await updateProfileAction({
        id: profileData.id,
        name,
        status,
        permissions: selectedPermissions,
      });
      if (!result.success) {
        setErrorMessage(result.error || 'Erro ao atualizar perfil');
        return;
      }
      router.push(ROUTES.PROFILES);
    });
  };

  return (
    <Card className="p-4">
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex-1 mr-4">
            <Label htmlFor="profileName">Nome do Perfil*</Label>
            <Input
              id="profileName"
              placeholder="Digite o Nome do Perfil"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-2 w-full"
              disabled={readOnly}
            />
          </div>

          <div className="flex-1">
            <Label>Status*</Label>
            <div className="mt-2 flex items-center space-x-2">
              <Toggle
                pressed={status === 1}
                onPressedChange={(pressed) => pressed && setStatus(1)}
                // Ao pressionar, cor verde primária
                className="data-[state=on]:bg-green-600 data-[state=on]:text-white transition-colors"
                disabled={readOnly}
              >
                Ativo
              </Toggle>
              <Toggle
                pressed={status === 0}
                onPressedChange={(pressed) => pressed && setStatus(0)}
                className="data-[state=on]:bg-green-600 data-[state=on]:text-white transition-colors"
                disabled={readOnly}
              >
                Inativo
              </Toggle>
            </div>
          </div>
        </div>

        <Separator />

        <div>
          <h2 className="text-lg font-bold mb-2">PERMISSÕES DE ACESSO</h2>
          <p className="text-sm text-gray-600 mb-4">Funcionalidades Acessíveis*</p>

          <div className="overflow-auto max-h-[50vh] pr-2">
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
              {groupedPermissions.map((group) => (
                <div key={group.group_identifier}>
                  <h3 className="font-bold mb-2">{group.group}</h3>
                  <div className="space-y-2">
                    {group.permissions.map((perm) => (
                      <div key={perm.name} className="flex items-center space-x-2">
                        <Checkbox
                          checked={selectedPermissions.includes(perm.name)}
                          onCheckedChange={() => handleTogglePermission(perm.name)}
                          id={perm.name}
                          className="h-5 w-5"
                          disabled={readOnly}
                        />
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

        {readOnly && (
          <div className="flex justify-end space-x-4">
            <Button
              variant="outline"
              type="button"
              onClick={() => router.push(ROUTES.PROFILE_EDIT(profileData.id))}
              disabled={isPending}
            >
              Editar
            </Button>
            <Button
              className="bg-green-600 text-white"
              variant="outline"
              type="button"
              onClick={() => router.push(ROUTES.PROFILES)}
              disabled={isPending}
            >
              Voltar
            </Button>
          </div>
        )}
        {!readOnly && (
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
        )}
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
