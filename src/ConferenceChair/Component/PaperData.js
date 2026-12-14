import React from 'react';
import { Badge, Button, Table, Text } from '@mantine/core';
import { TbLock } from 'react-icons/tb';
import { dateFormat, fullName } from '../../General/GeneralFunction';

// Rows for papers whose bidding is still open.
export default function PaperData({ paperList, closeBidding }) {
  return paperList.map((paper) => (
    <Table.Tr key={paper.paperID}>
      <Table.Td>
        <Text fw={600} size="sm">
          {paper.paperInfo.title}
        </Text>
      </Table.Td>
      <Table.Td style={{ whiteSpace: 'nowrap' }}>{dateFormat(paper.paperInfo.upload)}</Table.Td>
      <Table.Td>{fullName(paper)}</Table.Td>
      <Table.Td ta="center">
        <Badge variant="light" color="gray">
          {paper.reviewedTimes}
        </Badge>
      </Table.Td>
      <Table.Td>
        <Button size="xs" variant="light" leftSection={<TbLock size={14} />} onClick={() => closeBidding(paper)}>
          Close bidding
        </Button>
      </Table.Td>
    </Table.Tr>
  ));
}
