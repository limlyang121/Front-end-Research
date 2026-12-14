import React from 'react';
import { Link } from 'react-router-dom';
import { Button, Group, Table, Text, Tooltip } from '@mantine/core';
import { TbGavel, TbListCheck } from 'react-icons/tb';
import { dateFormat, fullName } from '../../General/GeneralFunction';

// Rows for papers whose bidding is closed and are waiting for an accept/reject decision.
export default function BidData({ paperList }) {
  return paperList.map(({ paper, allReviewed }) => (
    <Table.Tr key={paper.paperID}>
      <Table.Td>
        <Text fw={600} size="sm">
          {paper.paperInfo.title}
        </Text>
      </Table.Td>
      <Table.Td style={{ whiteSpace: 'nowrap' }}>{dateFormat(paper.paperInfo.upload)}</Table.Td>
      <Table.Td>{fullName(paper)}</Table.Td>
      <Table.Td>
        <Group gap="xs" wrap="nowrap">
          <Button size="xs" variant="light" leftSection={<TbListCheck size={14} />} component={Link} to={`/conference/papers/${paper.paperID}/bids`}>
            Bid status
          </Button>
          {allReviewed ? (
            <Button size="xs" variant="light" color="green" leftSection={<TbGavel size={14} />} component={Link} to={`/conference/papers/${paper.paperID}/reviews/Ready`}>
              Accept/Reject
            </Button>
          ) : (
            <Tooltip label="All reviews must be complete first">
              <span>
                <Button size="xs" variant="light" color="green" leftSection={<TbGavel size={14} />} disabled>
                  Accept/Reject
                </Button>
              </span>
            </Tooltip>
          )}
        </Group>
      </Table.Td>
    </Table.Tr>
  ));
}
