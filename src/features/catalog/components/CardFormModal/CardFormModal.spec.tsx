import { fireEvent, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ApiError } from '@/lib/api-error';
import { renderWithProviders } from '@/test/renderWithProviders';

import { catalogApi } from '../../catalog.api';
import type * as CatalogImage from '../../catalog.image';
import { readImageSize } from '../../catalog.image';
import type { Card, CardDuplicate } from '../../catalog.types';
import {
  album,
  albumCategory,
  card,
  cardCategory,
  language,
  pageOf,
  rarity,
} from '../../test/catalogFixtures';
import { CardFormModal } from './CardFormModal';

vi.mock('../../catalog.api', () => ({
  catalogApi: {
    createCard: vi.fn(),
    updateCard: vi.fn(),
    publishCard: vi.fn(),
    findCardDuplicates: vi.fn(),
    listDefaultCategories: vi.fn(),
    uploadImage: vi.fn(),
    listAlbums: vi.fn(),
    listCategories: vi.fn(),
    listRarities: vi.fn(),
    listLanguages: vi.fn(),
  },
}));

const DEFAULT_BACK_URL = 'https://hml-api.cromocard.com.br/uploads/cards/verso_pokemon.png';

vi.mock('../../catalog.image', async (importOriginal) => ({
  ...(await importOriginal<typeof CatalogImage>()),
  readImageSize: vi.fn(),
  localPreviewUrl: vi.fn(() => 'blob:previa-local'),
  releasePreviewUrl: vi.fn(),
}));

const FRONT_IMAGE_URL = 'https://hml-api.cromocard.com.br/uploads/cards/nova.webp';
const CREATE = 'Cadastrar Carta no Catálogo';
const EXISTING_CARD_LINK = 'Ver carta existente (abre em nova aba)';
const NO_DUPLICATE_NOTE = 'Nenhuma carta parecida encontrada no catálogo.';
const GARRINCHA_WARNING =
  'Já existe uma carta com este nome sem álbum: Garrincha. Você pode cadastrar mesmo assim.';
const garrincha: CardDuplicate = {
  id: card.id,
  name: 'Garrincha',
  number: null,
  code: null,
  status: 'ACTIVE',
};
const onSaved = vi.fn();

const onClose = vi.fn();

function renderModal(editing?: Card, source?: Card) {
  renderWithProviders({
    routes: [
      {
        path: '/',
        element: (
          <CardFormModal card={editing} source={source} onClose={onClose} onSaved={onSaved} />
        ),
      },
    ],
    initialPath: '/',
  });
}

const frontImage = () => new File(['imagem'], 'frente.webp', { type: 'image/webp' });

async function chooseOption(label: string, name: string) {
  await screen.findByRole('option', { name });
  const select = screen.getByLabelText(label);
  await userEvent.selectOptions(select, within(select).getByRole('option', { name }));
}

async function fillNewCard({ rarityName = rarity.name }: { rarityName?: string } = {}) {
  await userEvent.type(screen.getByLabelText('Nome da carta *'), 'Garrincha');
  await chooseOption('Franquia *', cardCategory.name);
  await chooseOption('Álbum', album.title);
  await userEvent.type(screen.getByLabelText('Numeração'), '10');
  if (rarityName) await chooseOption('Raridade *', rarityName);
  await chooseOption('Idioma *', language.name);
  await userEvent.upload(screen.getByLabelText('Escolher imagem da frente'), frontImage());
  await screen.findByRole('img', { name: 'Prévia: Imagem da frente' });
}

function pressEnterIn(field: HTMLElement) {
  const { form } = field as HTMLInputElement;
  const defaultButton = Array.from(form?.elements ?? []).find(
    (element): element is HTMLButtonElement =>
      element instanceof HTMLButtonElement && element.type === 'submit',
  );
  if (defaultButton && !defaultButton.disabled) fireEvent.click(defaultButton);
}

const numberTakenError = () =>
  new ApiError({
    status: 409,
    code: 'CARD_NUMBER_TAKEN',
    message: 'Já existe uma carta com este número no álbum',
  });

async function saveAndConfirm(submit = CREATE) {
  await userEvent.click(screen.getByRole('button', { name: submit }));
  expect(await screen.findByText('Confirma salvar os dados da carta?')).toBeVisible();
  await userEvent.click(screen.getByRole('button', { name: 'Confirmar' }));
}

describe('CardFormModal', () => {
  beforeEach(() => {
    vi.mocked(catalogApi.createCard).mockReset().mockResolvedValue(card);
    vi.mocked(catalogApi.updateCard).mockReset().mockResolvedValue(card);
    vi.mocked(catalogApi.publishCard).mockReset().mockResolvedValue(card);
    vi.mocked(catalogApi.findCardDuplicates).mockReset().mockResolvedValue([]);
    vi.mocked(catalogApi.listDefaultCategories).mockResolvedValue([
      { id: cardCategory.id, name: 'Pokémon', backImageUrl: DEFAULT_BACK_URL },
    ]);
    vi.mocked(catalogApi.uploadImage)
      .mockReset()
      .mockResolvedValue({ key: 'cards/nova.webp', url: FRONT_IMAGE_URL });
    vi.mocked(catalogApi.listAlbums).mockResolvedValue(pageOf([album]));
    vi.mocked(catalogApi.listCategories).mockResolvedValue(pageOf([cardCategory]));
    vi.mocked(catalogApi.listRarities).mockResolvedValue([rarity]);
    vi.mocked(catalogApi.listLanguages).mockResolvedValue([language]);
    vi.mocked(readImageSize).mockReset().mockResolvedValue({ width: 2400, height: 3360 });
    onSaved.mockReset();
    onClose.mockReset();
  });

  it('L11: escolher o álbum preenche a franquia dele; álbum sem franquia mantém a escolhida', async () => {
    const football = { ...album, id: `${album.id.slice(0, -2)}99`, title: 'Brasileirão 2026' };
    const withCategory = { ...football, categoryId: albumCategory.id, category: albumCategory };
    vi.mocked(catalogApi.listAlbums).mockResolvedValue(pageOf([album, withCategory]));
    vi.mocked(catalogApi.listCategories).mockResolvedValue(pageOf([cardCategory, albumCategory]));
    renderModal();
    await chooseOption('Franquia *', cardCategory.name);

    await chooseOption('Álbum', album.title);
    expect(screen.getByLabelText('Franquia *')).toHaveValue(cardCategory.id);
    await chooseOption('Álbum', withCategory.title);
    expect(screen.getByLabelText('Franquia *')).toHaveValue(albumCategory.id);
  });

  it('L11: o álbum da carta fora da primeira página volta com a franquia da carta', async () => {
    const football = { ...album, id: `${album.id.slice(0, -2)}99`, title: 'Brasileirão 2026' };
    const withCategory = { ...football, categoryId: albumCategory.id, category: albumCategory };
    vi.mocked(catalogApi.listAlbums).mockResolvedValue(pageOf([withCategory]));
    vi.mocked(catalogApi.listCategories).mockResolvedValue(pageOf([cardCategory, albumCategory]));
    renderModal(card);

    await chooseOption('Álbum', withCategory.title);
    expect(screen.getByLabelText('Franquia *')).toHaveValue(albumCategory.id);
    await chooseOption('Álbum', album.title);
    expect(screen.getByLabelText('Franquia *')).toHaveValue(cardCategory.id);
  });

  it('CA2: envia a imagem, confirma e cadastra a carta com todos os campos de publicação', async () => {
    renderModal();
    expect(screen.getByRole('dialog', { name: 'Cadastrar nova carta' })).toBeInTheDocument();
    await fillNewCard();
    await saveAndConfirm();

    await vi.waitFor(() =>
      expect(onSaved).toHaveBeenCalledWith({
        title: 'Carta cadastrada no catálogo',
        detail: 'Garrincha foi publicada e já aparece nas buscas.',
      }),
    );
    expect(catalogApi.uploadImage).toHaveBeenCalledWith('cards', expect.any(File));
    expect(vi.mocked(catalogApi.createCard).mock.calls[0]?.[1]).toBe('ACTIVE');
    expect(vi.mocked(catalogApi.createCard).mock.calls[0]?.[0]).toMatchObject({
      name: 'Garrincha',
      number: '10',
      albumId: album.id,
      categoryId: cardCategory.id,
      rarityId: rarity.id,
      languageId: language.id,
      frontImageUrl: FRONT_IMAGE_URL,
      backImageUrl: null,
    });
  });

  it('CA8: sem raridade, marca o campo e conta os campos destacados no rodapé', async () => {
    renderModal();
    await fillNewCard({ rarityName: '' });
    await userEvent.click(screen.getByRole('button', { name: CREATE }));

    expect(await screen.findByText('Selecione a raridade.')).toBeInTheDocument();
    expect(screen.getByLabelText('Raridade *')).toHaveAttribute('aria-invalid', 'true');
    expect(
      screen.getByText('Corrija o campo destacado para cadastrar a carta.'),
    ).toBeInTheDocument();
    expect(catalogApi.createCard).not.toHaveBeenCalled();
  });

  it('R8: mostra os erros de cada campo e não pede confirmação com dados inválidos', async () => {
    renderModal();
    await userEvent.click(screen.getByRole('button', { name: CREATE }));

    expect(await screen.findByText('Informe o nome da carta.')).toBeInTheDocument();
    expect(screen.getByText('Selecione a franquia.')).toBeInTheDocument();
    expect(screen.getByText('Envie a imagem da frente.')).toBeInTheDocument();
    expect(
      screen.getByText('Corrija os 5 campos destacados para cadastrar a carta.'),
    ).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Confirmar' })).not.toBeInTheDocument();
  });

  it('CA3: número repetido no álbum volta ao campo Numeração com o motivo do 409', async () => {
    vi.mocked(catalogApi.createCard).mockRejectedValue(numberTakenError());
    renderModal();
    await fillNewCard();
    await saveAndConfirm();

    expect(await screen.findByText('A numeração 010 já existe neste álbum.')).toBeInTheDocument();
    expect(screen.getByLabelText('Numeração')).toHaveAttribute('aria-invalid', 'true');
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(onSaved).not.toHaveBeenCalled();
  });

  it('R7: o número de uma carta excluída mostra o motivo que a API devolve', async () => {
    vi.mocked(catalogApi.createCard).mockRejectedValue(
      new ApiError({
        status: 409,
        code: 'CARD_NUMBER_TAKEN',
        message: 'O número pertence a uma carta excluída deste álbum',
      }),
    );
    renderModal();
    await fillNewCard();
    await saveAndConfirm();

    expect(
      await screen.findByText('O número pertence a uma carta excluída deste álbum'),
    ).toBeInTheDocument();
  });

  it('R4: edita a carta existente pelo id e avisa a auditoria', async () => {
    renderModal(card);
    expect(screen.getByRole('dialog', { name: 'Editar carta' })).toBeInTheDocument();
    expect(screen.getByText(`Altere os dados de ${card.name}.`)).toBeInTheDocument();
    expect(screen.getByText('Alterações registradas no log de auditoria.')).toBeInTheDocument();
    await userEvent.clear(screen.getByLabelText('Nome da carta *'));
    await userEvent.type(screen.getByLabelText('Nome da carta *'), 'Pelé Rei');
    await saveAndConfirm('Salvar alterações');

    await vi.waitFor(() =>
      expect(onSaved).toHaveBeenCalledWith(
        expect.objectContaining({ title: 'Carta atualizada no catálogo' }),
      ),
    );
    expect(vi.mocked(catalogApi.updateCard).mock.calls[0]?.[0]).toBe(card.id);
  });

  it('R8: leva ao campo o erro que a API devolve em details', async () => {
    vi.mocked(catalogApi.createCard).mockRejectedValue(
      new ApiError({
        status: 400,
        code: 'VALIDATION_ERROR',
        message: 'Dados inválidos',
        details: [{ field: 'rarityId', message: 'Selecione a raridade.' }],
      }),
    );
    renderModal();
    await fillNewCard();
    await saveAndConfirm();

    expect(await screen.findByText('Selecione a raridade.')).toBeInTheDocument();
    expect(screen.getByLabelText('Raridade *')).toHaveAttribute('aria-invalid', 'true');
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('R8: mostra no formulário o erro da API que não é de um campo', async () => {
    vi.mocked(catalogApi.createCard).mockRejectedValue(
      new ApiError({ status: 404, code: 'ALBUM_NOT_FOUND', message: 'Álbum não encontrado' }),
    );
    renderModal();
    await fillNewCard();
    await saveAndConfirm();

    expect(await screen.findByRole('alert')).toHaveTextContent('Álbum não encontrado');
  });

  it('R8: leva o foco ao Confirmar e o devolve ao Salvar no Voltar', async () => {
    renderModal(card);
    await userEvent.click(screen.getByRole('button', { name: 'Salvar alterações' }));

    const confirm = await screen.findByRole('button', { name: 'Confirmar' });
    expect(confirm).toHaveFocus();
    expect(confirm).toHaveAccessibleDescription('Confirma salvar os dados da carta?');
    await userEvent.click(screen.getByRole('button', { name: 'Voltar' }));
    expect(screen.getByRole('button', { name: 'Salvar alterações' })).toHaveFocus();
  });

  it('R6: na edição, mantém o álbum da carta e mostra a numeração com o total do álbum', () => {
    vi.mocked(catalogApi.listAlbums).mockResolvedValue(pageOf([]));
    renderModal(card);

    expect(screen.getByLabelText('Álbum')).toHaveValue(album.id);
    expect(screen.getByRole('option', { name: album.title })).toBeInTheDocument();
    expect(screen.getByLabelText('Total de cartas do álbum')).toHaveTextContent('670');
  });

  it('R6: na edição, mostra a raridade e o idioma da carta antes de as opções carregarem', () => {
    vi.mocked(catalogApi.listRarities).mockReturnValue(new Promise(() => undefined));
    vi.mocked(catalogApi.listLanguages).mockReturnValue(new Promise(() => undefined));
    renderModal(card);

    expect(screen.getByLabelText('Raridade *')).toHaveValue(rarity.id);
    expect(screen.getByLabelText('Idioma *')).toHaveValue(language.id);
  });

  it('L5: sem álbum, a numeração não tem total', async () => {
    renderModal();

    expect(await screen.findByLabelText('Total de cartas do álbum')).toHaveTextContent('—');
  });

  it('R12: só libera o salvar depois que a imagem termina de subir', async () => {
    let finishUpload: (image: { key: string; url: string }) => void = () => undefined;
    vi.mocked(catalogApi.uploadImage).mockReturnValue(
      new Promise((resolve) => {
        finishUpload = resolve;
      }),
    );
    renderModal(card);
    await userEvent.upload(screen.getByLabelText('Substituir imagem da frente'), frontImage());

    await vi.waitFor(() =>
      expect(screen.getByRole('button', { name: 'Salvar alterações' })).toBeDisabled(),
    );
    finishUpload({ key: 'cards/nova.webp', url: FRONT_IMAGE_URL });
    await vi.waitFor(() =>
      expect(screen.getByRole('button', { name: 'Salvar alterações' })).toBeEnabled(),
    );
  });

  it('CA1: duplicar abre o formulário com os dados da carta de origem, sem numeração, código e imagens', async () => {
    renderModal(undefined, card);

    expect(screen.getByRole('dialog', { name: 'Duplicar carta' })).toBeInTheDocument();
    expect(
      screen.getByText(
        `Dados copiados de ${card.name}. Informe a numeração, o código e as imagens da nova carta.`,
      ),
    ).toBeInTheDocument();
    expect(screen.getByLabelText('Nome da carta *')).toHaveValue(card.name);
    expect(await screen.findByLabelText('Franquia *')).toHaveValue(cardCategory.id);
    expect(screen.getByLabelText('Álbum')).toHaveValue(album.id);
    expect(screen.getByLabelText('Raridade *')).toHaveValue(rarity.id);
    expect(screen.getByLabelText('Idioma *')).toHaveValue(language.id);
    expect(screen.getByLabelText('Variantes')).toHaveValue('Holofoil, Shadowless');
    expect(screen.getByLabelText('Descrição')).toHaveValue('Lenda do futebol.');
    expect(screen.getByLabelText('Numeração')).toHaveValue('');
    expect(screen.getByLabelText('Código')).toHaveValue('');
    expect(screen.getByLabelText('Escolher imagem da frente')).toBeInTheDocument();
  });

  it('CA2: a carta duplicada é cadastrada como nova, com a numeração, o código e a imagem novos', async () => {
    renderModal(undefined, card);
    await userEvent.type(screen.getByLabelText('Numeração'), '11');
    await userEvent.type(screen.getByLabelText('Código'), 'CRD-FUT-0011');
    await userEvent.upload(screen.getByLabelText('Escolher imagem da frente'), frontImage());
    await screen.findByRole('img', { name: 'Prévia: Imagem da frente' });
    await saveAndConfirm();

    await vi.waitFor(() =>
      expect(onSaved).toHaveBeenCalledWith(
        expect.objectContaining({ title: 'Carta cadastrada no catálogo' }),
      ),
    );
    expect(catalogApi.updateCard).not.toHaveBeenCalled();
    expect(vi.mocked(catalogApi.createCard).mock.calls[0]?.[0]).toMatchObject({
      name: card.name,
      number: '11',
      code: 'CRD-FUT-0011',
      variants: 'Holofoil, Shadowless',
      albumId: album.id,
      categoryId: cardCategory.id,
      rarityId: rarity.id,
      languageId: language.id,
      frontImageUrl: FRONT_IMAGE_URL,
      backImageUrl: null,
    });
  });

  it('CA5: código em uso volta ao campo Código dizendo de qual carta ele é', async () => {
    vi.mocked(catalogApi.createCard).mockRejectedValue(
      new ApiError({
        status: 409,
        code: 'CARD_CODE_TAKEN',
        message: 'Já existe uma carta com este código',
        details: [{ field: 'code', message: 'Este código já está em uso por Charizard.' }],
      }),
    );
    renderModal();
    await fillNewCard();
    await userEvent.type(screen.getByLabelText('Código'), 'CRD-POK-0004');
    await saveAndConfirm();

    expect(
      await screen.findByText('Este código já está em uso por Charizard.'),
    ).toBeInTheDocument();
    expect(screen.getByLabelText('Código')).toHaveAttribute('aria-invalid', 'true');
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('R6: cancelar a duplicação fecha o formulário sem cadastrar a carta', async () => {
    renderModal(undefined, card);
    await userEvent.click(screen.getByRole('button', { name: 'Cancelar' }));

    expect(onClose).toHaveBeenCalled();
    expect(catalogApi.createCard).not.toHaveBeenCalled();
  });

  it('CCD106 CA1: salva o rascunho só com o nome, sem pedir confirmação', async () => {
    renderModal();
    await userEvent.type(screen.getByLabelText('Nome da carta *'), 'Zapdos');
    await userEvent.type(screen.getByLabelText('Ano de lançamento'), '1999');
    await userEvent.click(screen.getByRole('button', { name: 'Salvar como Rascunho' }));

    await vi.waitFor(() =>
      expect(onSaved).toHaveBeenCalledWith({
        title: 'Rascunho salvo',
        detail: 'Zapdos fica fora do catálogo até ser cadastrada. Encontre-a no filtro Rascunhos.',
      }),
    );
    expect(vi.mocked(catalogApi.createCard).mock.calls[0]).toEqual([
      expect.objectContaining({ name: 'Zapdos', releaseYear: 1999, rarityId: null }),
      'DRAFT',
    ]);
    expect(screen.queryByRole('button', { name: 'Confirmar' })).not.toBeInTheDocument();
  });

  it('CCD106 CA1: clicar duas vezes em Salvar como Rascunho salva uma vez só', async () => {
    let finish: (value: Card) => void = () => undefined;
    vi.mocked(catalogApi.createCard).mockReturnValue(new Promise((resolve) => (finish = resolve)));
    renderModal();
    await userEvent.type(screen.getByLabelText('Nome da carta *'), 'Zapdos');
    const draftButton = screen.getByRole('button', { name: 'Salvar como Rascunho' });

    fireEvent.click(draftButton);
    fireEvent.click(draftButton);
    await vi.waitFor(() => expect(catalogApi.createCard).toHaveBeenCalled());
    finish(card);

    await vi.waitFor(() => expect(onSaved).toHaveBeenCalled());
    expect(catalogApi.createCard).toHaveBeenCalledTimes(1);
  });

  it('CCD106 R5: Enter num campo valida como cadastro e não salva o rascunho', async () => {
    renderModal();
    await userEvent.type(screen.getByLabelText('Nome da carta *'), 'Zapdos');
    pressEnterIn(screen.getByLabelText('Nome da carta *'));

    expect(await screen.findByText('Selecione a raridade.')).toBeInTheDocument();
    expect(catalogApi.createCard).not.toHaveBeenCalled();
    expect(onSaved).not.toHaveBeenCalled();
  });

  it('CCD106 R5: Enter com a carta completa leva à confirmação do cadastro', async () => {
    renderModal();
    await fillNewCard();
    pressEnterIn(screen.getByLabelText('Numeração'));

    expect(await screen.findByText('Confirma salvar os dados da carta?')).toBeVisible();
    expect(catalogApi.createCard).not.toHaveBeenCalled();
  });

  it('CCD106 CA3: clicar duas vezes em Confirmar cadastra uma vez só', async () => {
    let finish: (value: Card) => void = () => undefined;
    vi.mocked(catalogApi.createCard).mockReturnValue(new Promise((resolve) => (finish = resolve)));
    renderModal();
    await fillNewCard();
    await userEvent.click(screen.getByRole('button', { name: CREATE }));
    const confirm = await screen.findByRole('button', { name: 'Confirmar' });

    fireEvent.click(confirm);
    fireEvent.click(confirm);
    await vi.waitFor(() => expect(catalogApi.createCard).toHaveBeenCalled());
    finish(card);

    await vi.waitFor(() => expect(onSaved).toHaveBeenCalled());
    expect(catalogApi.createCard).toHaveBeenCalledTimes(1);
  });

  it('CCD106 CA3: clicar duas vezes em Confirmar publica o rascunho uma vez só', async () => {
    let finish: (value: Card) => void = () => undefined;
    vi.mocked(catalogApi.publishCard).mockReturnValue(new Promise((resolve) => (finish = resolve)));
    renderModal({ ...card, status: 'DRAFT' });
    await userEvent.click(screen.getByRole('button', { name: CREATE }));
    const confirm = await screen.findByRole('button', { name: 'Confirmar' });

    fireEvent.click(confirm);
    fireEvent.click(confirm);
    await vi.waitFor(() => expect(catalogApi.publishCard).toHaveBeenCalled());
    finish(card);

    await vi.waitFor(() => expect(onSaved).toHaveBeenCalled());
    expect(catalogApi.publishCard).toHaveBeenCalledTimes(1);
  });

  it('CCD106 R5: depois de salvar o rascunho, Cadastrar volta a exigir todos os campos', async () => {
    renderModal();
    await userEvent.type(screen.getByLabelText('Nome da carta *'), 'Zapdos');
    await userEvent.click(screen.getByRole('button', { name: 'Salvar como Rascunho' }));
    await vi.waitFor(() => expect(onSaved).toHaveBeenCalled());

    await userEvent.click(screen.getByRole('button', { name: CREATE }));

    expect(await screen.findByText('Selecione a raridade.')).toBeInTheDocument();
  });

  it('CCD106 R2: o rascunho sem nome mostra o erro e não é salvo', async () => {
    renderModal();
    await userEvent.click(screen.getByRole('button', { name: 'Salvar como Rascunho' }));

    expect(await screen.findByText('Informe o nome da carta.')).toBeInTheDocument();
    expect(screen.queryByText('Selecione a raridade.')).not.toBeInTheDocument();
    expect(catalogApi.createCard).not.toHaveBeenCalled();
  });

  it('CCD106 CA2, CA3: abre o rascunho com os dados salvos e publica depois de completar', async () => {
    const draft: Card = { ...card, status: 'DRAFT', rarityId: null, rarity: null };
    renderModal(draft);

    expect(screen.getByRole('dialog', { name: 'Editar rascunho' })).toBeInTheDocument();
    expect(screen.getByLabelText('Nome da carta *')).toHaveValue(card.name);
    expect(screen.getByLabelText('Ano de lançamento')).toHaveValue('1958');
    await chooseOption('Raridade *', rarity.name);
    await saveAndConfirm();

    await vi.waitFor(() =>
      expect(catalogApi.publishCard).toHaveBeenCalledWith(
        card.id,
        expect.objectContaining({ rarityId: rarity.id }),
      ),
    );
    expect(catalogApi.updateCard).not.toHaveBeenCalled();
    expect(onSaved).toHaveBeenCalledWith(
      expect.objectContaining({ title: 'Carta cadastrada no catálogo' }),
    );
  });

  it('CCD106 R2: salvar o rascunho de novo não publica', async () => {
    renderModal({ ...card, status: 'DRAFT' });
    await userEvent.click(screen.getByRole('button', { name: 'Salvar como Rascunho' }));

    await vi.waitFor(() => expect(catalogApi.updateCard).toHaveBeenCalled());
    expect(catalogApi.publishCard).not.toHaveBeenCalled();
  });

  it('CCD106 CA4: publicar o rascunho sem raridade marca o campo e não salva', async () => {
    renderModal({ ...card, status: 'DRAFT', rarityId: null, rarity: null });
    await userEvent.click(screen.getByRole('button', { name: CREATE }));

    expect(await screen.findByText('Selecione a raridade.')).toBeInTheDocument();
    expect(catalogApi.updateCard).not.toHaveBeenCalled();
    expect(catalogApi.publishCard).not.toHaveBeenCalled();
  });

  it('CCD106 CA4: o 400 da publicação marca o campo que a API devolve e mantém o rascunho', async () => {
    vi.mocked(catalogApi.publishCard).mockRejectedValue(
      new ApiError({
        status: 400,
        code: 'VALIDATION_ERROR',
        message: 'Dados inválidos',
        details: [{ field: 'rarityId', message: 'Selecione a raridade.' }],
      }),
    );
    renderModal({ ...card, status: 'DRAFT' });
    await saveAndConfirm();

    expect(await screen.findByText('Selecione a raridade.')).toBeInTheDocument();
    expect(screen.getByLabelText('Raridade *')).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByRole('dialog', { name: 'Editar rascunho' })).toBeInTheDocument();
    expect(onSaved).not.toHaveBeenCalled();
  });

  it('CCD106 CA13: a publicação que falha não grava as alterações do formulário à parte', async () => {
    vi.mocked(catalogApi.publishCard).mockRejectedValue(
      new ApiError({ status: 500, code: 'INTERNAL_ERROR', message: 'Erro interno do servidor' }),
    );
    renderModal({ ...card, status: 'DRAFT', rarityId: null, rarity: null });
    await chooseOption('Raridade *', rarity.name);
    await saveAndConfirm();

    expect(await screen.findByRole('alert')).toHaveTextContent('Erro interno do servidor');
    expect(catalogApi.publishCard).toHaveBeenCalledTimes(1);
    expect(catalogApi.updateCard).not.toHaveBeenCalled();
    expect(onSaved).not.toHaveBeenCalled();
  });

  it('CCD106 CA5: sem verso enviado, mostra o verso padrão da franquia', async () => {
    renderModal();
    await chooseOption('Franquia *', cardCategory.name);

    expect(screen.getByText('verso_pokemon.png')).toBeInTheDocument();
    expect(screen.getByText('Padrão')).toBeInTheDocument();
    expect(
      screen.getByText('Verso padrão da franquia Pokémon, usado quando nenhum verso é enviado.'),
    ).toBeInTheDocument();
  });

  it('CCD106 CA11: a subcategoria mostra o verso da raiz mesmo com a raiz fora da primeira página', async () => {
    const root = { ...albumCategory, name: 'Pokémon' };
    const subcategory = { ...cardCategory, name: 'Base Set', parentCategoryId: root.id };
    vi.mocked(catalogApi.listDefaultCategories).mockResolvedValue([
      { id: root.id, name: root.name, backImageUrl: DEFAULT_BACK_URL },
    ]);
    vi.mocked(catalogApi.listCategories).mockImplementation(({ page }) =>
      Promise.resolve(page === 2 ? pageOf([root], 2) : pageOf([subcategory], 2)),
    );
    renderModal();
    await chooseOption('Franquia *', subcategory.name);

    expect(
      await screen.findByText(
        'Verso padrão da franquia Pokémon, usado quando nenhum verso é enviado.',
      ),
    ).toBeInTheDocument();
    expect(catalogApi.listCategories).toHaveBeenCalledWith({ page: 2, pageSize: 100 });
  });

  it('CCD106 CA6: avisa da possível duplicata no álbum, com o link, e deixa cadastrar', async () => {
    vi.mocked(catalogApi.findCardDuplicates).mockResolvedValue([
      { id: card.id, name: 'Garrincha', number: '4', code: 'CRD-POK-0004', status: 'ACTIVE' },
    ]);
    renderModal();
    await fillNewCard();

    expect(
      await screen.findByText(
        'Já existe uma carta com este nome neste álbum: Garrincha #004 (CRD-POK-0004). Você pode cadastrar mesmo assim.',
      ),
    ).toBeInTheDocument();
    const existingCard = screen.getByRole('link', { name: EXISTING_CARD_LINK });
    expect(existingCard).toHaveAttribute('href', `/cartas/${card.id}`);
    expect(existingCard).toHaveAttribute('target', '_blank');
    expect(existingCard).toHaveTextContent('Ver carta existente');
    expect(screen.getByText('Possível duplicata encontrada.')).toBeInTheDocument();
    await saveAndConfirm();
    await vi.waitFor(() => expect(catalogApi.createCard).toHaveBeenCalled());
  });

  it('CCD106 CA6: com várias cartas parecidas, o aviso mostra só a primeira', async () => {
    vi.mocked(catalogApi.findCardDuplicates).mockResolvedValue([
      { id: card.id, name: 'Garrincha', number: '4', code: null, status: 'ACTIVE' },
      {
        id: `${card.id.slice(0, -2)}99`,
        name: 'Garrincha',
        number: '7',
        code: null,
        status: 'DRAFT',
      },
    ]);
    renderModal();
    await userEvent.type(screen.getByLabelText('Nome da carta *'), 'Garrincha');

    expect(
      await screen.findByText(
        'Já existe uma carta com este nome sem álbum: Garrincha #004. Você pode cadastrar mesmo assim.',
      ),
    ).toBeInTheDocument();
    expect(screen.queryByText(/#007/)).not.toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: EXISTING_CARD_LINK })).toHaveLength(1);
  });

  it('CCD106 CA6: só diz que não há carta parecida depois que a busca responde', async () => {
    let answer: (duplicates: CardDuplicate[]) => void = () => undefined;
    vi.mocked(catalogApi.findCardDuplicates).mockReturnValue(
      new Promise((resolve) => (answer = resolve)),
    );
    renderModal();

    expect(screen.queryByText(NO_DUPLICATE_NOTE)).not.toBeInTheDocument();
    await userEvent.type(screen.getByLabelText('Nome da carta *'), 'Zapdos');
    await vi.waitFor(() => expect(catalogApi.findCardDuplicates).toHaveBeenCalled());
    expect(screen.queryByText(NO_DUPLICATE_NOTE)).not.toBeInTheDocument();
    answer([]);

    expect(await screen.findByText(NO_DUPLICATE_NOTE)).toBeInTheDocument();
  });

  it('CCD106 CA6: o aviso de duplicata continua enquanto a nova busca não responde', async () => {
    vi.mocked(catalogApi.findCardDuplicates)
      .mockResolvedValueOnce([garrincha])
      .mockReturnValue(new Promise(() => undefined));
    renderModal();
    await userEvent.type(screen.getByLabelText('Nome da carta *'), 'Garrincha');
    expect(await screen.findByText(GARRINCHA_WARNING)).toBeInTheDocument();

    await userEvent.type(screen.getByLabelText('Nome da carta *'), 's');
    await vi.waitFor(() =>
      expect(catalogApi.findCardDuplicates).toHaveBeenLastCalledWith(
        expect.objectContaining({ name: 'Garrinchas' }),
      ),
    );

    expect(screen.getByText(GARRINCHA_WARNING)).toBeInTheDocument();
    expect(screen.getByText('Possível duplicata encontrada.')).toBeInTheDocument();
  });

  it('CCD106 CA6: apagar o nome tira o aviso de duplicata', async () => {
    vi.mocked(catalogApi.findCardDuplicates).mockResolvedValue([garrincha]);
    renderModal();
    await userEvent.type(screen.getByLabelText('Nome da carta *'), 'Garrincha');
    expect(await screen.findByText(GARRINCHA_WARNING)).toBeInTheDocument();

    await userEvent.clear(screen.getByLabelText('Nome da carta *'));

    await vi.waitFor(() => expect(screen.queryByText(GARRINCHA_WARNING)).not.toBeInTheDocument());
    expect(screen.queryByText(NO_DUPLICATE_NOTE)).not.toBeInTheDocument();
  });

  it('CCD106 CA6: o aviso entra numa região de status que já existia, para o leitor de tela anunciar', async () => {
    vi.mocked(catalogApi.findCardDuplicates).mockResolvedValue([garrincha]);
    renderModal();
    const status = screen.getByRole('status');
    expect(status).toBeEmptyDOMElement();

    await userEvent.type(screen.getByLabelText('Nome da carta *'), 'Garrincha');

    await vi.waitFor(() => expect(status).toHaveTextContent(GARRINCHA_WARNING));
  });

  it('CCD106 CA12: o rascunho parecido leva à Gestão no filtro Rascunhos', async () => {
    vi.mocked(catalogApi.findCardDuplicates).mockResolvedValue([
      { id: card.id, name: 'Zapdos', number: null, code: null, status: 'DRAFT' },
    ]);
    renderModal();
    await userEvent.type(screen.getByLabelText('Nome da carta *'), 'Zapdos');

    expect(
      await screen.findByText(
        'Já existe uma carta com este nome sem álbum: Zapdos, salva como rascunho. Você pode cadastrar mesmo assim.',
      ),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: EXISTING_CARD_LINK })).toHaveAttribute(
      'href',
      '/backoffice/catalog?status=DRAFT&q=Zapdos',
    );
    expect(catalogApi.findCardDuplicates).toHaveBeenLastCalledWith({
      name: 'Zapdos',
      albumId: undefined,
      excludeId: undefined,
    });
  });

  it('CCD106 CA10: a numeração repetida no rascunho volta ao campo com zeros, como no Figma', async () => {
    vi.mocked(catalogApi.createCard).mockRejectedValue(numberTakenError());
    renderModal();
    await userEvent.type(screen.getByLabelText('Nome da carta *'), 'Zapdos');
    await chooseOption('Álbum', album.title);
    await userEvent.type(screen.getByLabelText('Numeração'), '4');
    await userEvent.click(screen.getByRole('button', { name: 'Salvar como Rascunho' }));

    expect(await screen.findByText('A numeração 004 já existe neste álbum.')).toBeInTheDocument();
    expect(screen.getByLabelText('Numeração')).toHaveAttribute('aria-invalid', 'true');
    expect(onSaved).not.toHaveBeenCalled();
  });

  it('CCD106 CA10: publicar o rascunho com a numeração repetida mostra o 409 no campo', async () => {
    vi.mocked(catalogApi.publishCard).mockRejectedValue(numberTakenError());
    renderModal({ ...card, status: 'DRAFT', number: '4' });
    await saveAndConfirm();

    expect(await screen.findByText('A numeração 004 já existe neste álbum.')).toBeInTheDocument();
    expect(screen.getByRole('dialog', { name: 'Editar rascunho' })).toBeInTheDocument();
    expect(onSaved).not.toHaveBeenCalled();
  });

  it('CCD106: a edição de carta publicada não mostra o botão de rascunho', () => {
    renderModal(card);

    expect(screen.queryByRole('button', { name: 'Salvar como Rascunho' })).not.toBeInTheDocument();
  });

  it('R12: imagem abaixo de 1200×1600 px não é enviada e o campo explica o mínimo', async () => {
    vi.mocked(readImageSize).mockResolvedValue({ width: 800, height: 1000 });
    renderModal();
    await userEvent.upload(screen.getByLabelText('Escolher imagem da frente'), frontImage());

    expect(await screen.findByText('Abaixo do mínimo')).toBeInTheDocument();
    expect(screen.getByRole('alert')).toHaveTextContent(
      'A imagem precisa ter no mínimo 1200×1600 px.',
    );
    expect(catalogApi.uploadImage).not.toHaveBeenCalled();
  });
});
