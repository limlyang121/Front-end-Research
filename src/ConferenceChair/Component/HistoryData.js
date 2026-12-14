import * as React from 'react';
import { Link } from 'react-router-dom';
import { Button, Table, Text } from '@mantine/core';
import { TbStar } from 'react-icons/tb';
import { dateFormat, fullName } from '../../General/GeneralFunction';
import { StatusBadge } from '../../components/StatusBadge';

// Rows for papers that have already been accepted or rejected.
export default function HistoryData({ paperList }) {
  return paperList.map((paper) => (
    <Table.Tr key={paper.paperID}>
      <Table.Td>
        <Text fw={600} size="sm">
          {paper.paperInfo.title}
        </Text>
      </Table.Td>
      <Table.Td style={{ whiteSpace: 'nowrap' }}>{dateFormat(paper.paperInfo.upload)}</Table.Td>
      <Table.Td>{fullName(paper)}</Table.Td>
      <Table.Td>
        <StatusBadge status={paper.status} />
      </Table.Td>
      <Table.Td>
        <Button size="xs" variant="light" leftSection={<TbStar size={14} />} component={Link} to={`/conference/papers/${paper.paperID}/reviews/Complete`}>
          See reviews
        </Button>
      </Table.Td>
    </Table.Tr>
  ));
}
