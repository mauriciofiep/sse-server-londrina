'use client';
import React, { useCallback } from 'react';
import dynamic from 'next/dynamic';

import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { useRouter } from 'next/navigation';
import { zodResolver } from '@hookform/resolvers/zod';
import { groupFormSchema } from '~/validations/groups';
import { Group, GroupFormMode, GroupPublicLightingPoint } from '~/interfaces/group';
import { useGroupDetail } from '../../contexts/group-detail-context';
import { ROUTES } from '~/configs/routes';
import { Column } from '~/components/DataTable';
import { GroupPointsList } from './components/group-point-list';
import { FormActions } from './components/group-form-action';
import { useGroupList } from '../../contexts/group-list-context';
import { FormAndMapContainer } from './components/group-form-container';
import { GroupFormFields } from './components/group-form-fields';

const GroupMap = dynamic(() => import('../group-map'), {
  ssr: false,
});

type GroupFormData = z.infer<typeof groupFormSchema>;

interface GroupFormProps {
  type?: GroupFormMode;
  group?: Group;
}

const GroupForm = ({ type = GroupFormMode.LIST, group }: GroupFormProps) => {
  const initialCenter: [number, number] = [-23.3105, -51.1629];
  const router = useRouter();

  const { geoJsonData, operatingModes, telemanagements } = useGroupList();
  const { setGroup, save } = useGroupDetail();

  console.log(initialCenter, geoJsonData);
  const {
    register,
    setValue,
    trigger,
    formState: { errors },
  } = useForm<GroupFormData>({
    resolver: zodResolver(groupFormSchema),
    mode: 'onChange',
  });

  const handleValueChange = useCallback(
    (field: keyof GroupFormData, value: unknown) => {
      setValue(field, value as never);
      setGroup({ [field]: value });
    },
    [setValue, setGroup],
  );

  const handleAction = async () => {
    if (type === GroupFormMode.VIEW) {
      router.push(ROUTES.GROUPS_EDIT(group?.id as number));
      return;
    }

    const isValid = await trigger();
    console.log(isValid);
    if (isValid) save();
  };

  const columns: Column<GroupPublicLightingPoint>[] = [
    {
      key: 'tag',
      header: 'Etiquetas dos pontos IP',
      render: (item) => item.tag,
    },
  ];

  return (
    <>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {type !== GroupFormMode.LIST && (
          <GroupPointsList
            points={group?.public_lighting_points ?? []}
            columns={columns}
            mode={type}
          />
        )}

        <FormAndMapContainer type={type}>
          {type !== GroupFormMode.LIST && (
            <GroupFormFields
              group={group!}
              errors={errors}
              register={register}
              operatingModes={operatingModes}
              telemanagements={telemanagements}
              onValueChange={handleValueChange}
              mode={type}
            />
          )}
          <GroupMap
            geoJsonData={geoJsonData}
            group={group!}
            initialCenter={initialCenter}
            type={type}
          />
        </FormAndMapContainer>
      </div>

      {type !== GroupFormMode.LIST && (
        <FormActions
          type={type}
          cancelHref={ROUTES.GROUPS}
          editHref={ROUTES.GROUPS_EDIT(group?.id as number)}
          onSave={handleAction}
        />
      )}
    </>
  );
};

export default GroupForm;
